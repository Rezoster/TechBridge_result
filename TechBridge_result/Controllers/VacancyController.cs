namespace TechBridge.Controllers
{
    using Microsoft.AspNetCore.Http.HttpResults;
    using Microsoft.AspNetCore.Mvc;
    using Microsoft.EntityFrameworkCore;
    using System.Linq;
    using TechBridge.Data;
    using TechBridge.Models;

    [ApiController]
    [Route("api/Vacancy")]
    public class VacancyController : ControllerBase
    {
        private readonly AppDbContext _db;

        public VacancyController(AppDbContext db) => _db = db;

        [HttpGet]
        public IActionResult GetAll()
        {
            var vacancies = _db.Vacancies
                .Include(v => v.Skills)
                .ThenInclude(s => s.Skill)
                .Select(v => new
                {
                    v.Id,
                    v.Title,
                    v.Description,
                    v.Company,
                    v.City,
                    v.Latitude,
                    v.Longitude,
                    v.SalaryFrom,
                    v.SalaryTo,
                    v.Currency,
                    v.CreatedAt,

                    applicationsCount = _db.Applications.Count(a => a.VacancyId == v.Id),

                    skills = v.Skills.Select(s => new
                    {
                        skill = new
                        {
                            name = s.Skill.Name
                        },
                        level = s.Level,
                        isRequired = s.IsRequired
                    })
                })
                .ToList();

            return Ok(vacancies);
        }

        [HttpGet("{id}")]
        public IActionResult Get(int id)
        {
            var vacancy = _db.Vacancies
                .Include(v => v.Skills)
                .ThenInclude(s => s.Skill)
                .FirstOrDefault(v => v.Id == id);
            if (vacancy == null) return NotFound();
            return Ok(vacancy);
        }

        [HttpPut("{id}")]
        public IActionResult Update(int id, Vacancy updated, int userId)
        {
            var vacancy = _db.Vacancies
                .Include(v => v.Skills)
                .FirstOrDefault(v => v.Id == id);

            if (vacancy == null)
                return NotFound();

            if (vacancy.UserId != userId)
                return BadRequest("Не твоя вакансия");

            vacancy.Currency = updated.Currency;
            vacancy.WorkFormat = updated.WorkFormat;
            vacancy.Address = updated.Address;
            vacancy.EmploymentType = updated.EmploymentType;
            vacancy.HoursPerDay = updated.HoursPerDay;
            vacancy.StartTime = updated.StartTime;
            vacancy.Title = updated.Title;
            vacancy.Description = updated.Description;
            vacancy.City = updated.City;
            vacancy.SalaryFrom = updated.SalaryFrom;
            vacancy.SalaryTo = updated.SalaryTo;

            _db.VacancySkills.RemoveRange(vacancy.Skills);

            foreach (var s in updated.Skills)
            {
                vacancy.Skills.Add(new VacancySkill
                {
                    SkillId = s.SkillId,
                    Level = s.Level,
                    YearsOfExperience = s.YearsOfExperience,
                    IsRequired = s.IsRequired
                });
            }

            _db.SaveChanges();

            return Ok(vacancy);
        }

        [HttpPost("filter")]
        public async Task<IActionResult> FilterVacancies([FromBody] VacancyFilterDto filter)
        {
            var query = BuildVacancyQuery();

            if (filter.CategoryId.HasValue)
            {
                query = query.Where(v =>
                    v.Skills.Any(vs =>
                        vs.Skill != null &&
                        vs.Skill.CategoryId == filter.CategoryId));
            }

            if (filter.IncludeSkillIds != null && filter.IncludeSkillIds.Any())
            {
                foreach (var skillId in filter.IncludeSkillIds)
                {
                    var id = skillId;
                    query = query.Where(v => v.Skills.Any(s => s.SkillId == id));
                }
            }

            if (filter.ExcludeSkillIds != null && filter.ExcludeSkillIds.Any())
            {
                foreach (var skillId in filter.ExcludeSkillIds)
                {
                    var id = skillId;
                    query = query.Where(v => !v.Skills.Any(s => s.SkillId == id));
                }
            }

            if (filter.IncludeWorkFormats?.Any() == true)
            {
                query = query.Where(v => filter.IncludeWorkFormats.Contains(v.WorkFormat));
            }

            if (filter.ExcludeWorkFormats?.Any() == true)
            {
                query = query.Where(v => !filter.ExcludeWorkFormats.Contains(v.WorkFormat));
            }
            
            if (filter.IncludeEmploymentTypes?.Any() == true)
            {
                query = query.Where(v => filter.IncludeEmploymentTypes.Contains(v.EmploymentType));
            }

            if (filter.ExcludeEmploymentTypes?.Any() == true)
            {
                query = query.Where(v => !filter.ExcludeEmploymentTypes.Contains(v.EmploymentType));
            }

            if (filter.MinSalary.HasValue)
            {
                query = query.Where(v => v.SalaryTo >= filter.MinSalary.Value);
            }

            if (filter.MaxSalary.HasValue)
            {
                query = query.Where(v => v.SalaryFrom <= filter.MaxSalary.Value);
            }

            var result = await MapVacancy(query).ToListAsync();

            return Ok(result);
        }

        private IQueryable<Vacancy> BuildVacancyQuery()
        {
            return _db.Vacancies
                .Include(v => v.Skills)
                    .ThenInclude(vs => vs.Skill);
        }

        private IQueryable<object> MapVacancy(IQueryable<Vacancy> query)
        {
            return query.Select(v => new
            {
                v.Id,
                v.Title,
                v.Description,
                v.Company,
                v.City,
                v.Latitude,
                v.Longitude,
                v.SalaryFrom,
                v.SalaryTo,
                v.Currency,
                v.CreatedAt,

                applicationsCount = _db.Applications.Count(a => a.VacancyId == v.Id),

                skills = v.Skills.Select(s => new
                {
                    skill = new
                    {
                        name = s.Skill.Name
                    },
                    level = s.Level,
                    isRequired = s.IsRequired
                })
            });
        }

        [HttpPost]
        public IActionResult Create([FromBody] Vacancy vacancy)
        {
            var userId = int.Parse(Request.Query["userId"]);
            var user = _db.Users.Find(userId);

            if (user == null)
                return NotFound();

            if (user.Role != UserRole.Recruiter)
                return BadRequest("Only recruiters");

            if (!user.IsApproved)
                return BadRequest("Рекрутер не подтвержден");

            if (string.IsNullOrEmpty(vacancy.Title) || string.IsNullOrEmpty(vacancy.City))
                return BadRequest("Title и City обязательны");

            var skills = vacancy.Skills;
            vacancy.Skills = null;

            vacancy.Company = user.Company;
            vacancy.UserId = user.Id;
            vacancy.CreatedAt = DateTime.UtcNow;

            _db.Vacancies.Add(vacancy);
            _db.SaveChanges();

            if (skills != null)
            {
                foreach (var s in skills)
                {
                    _db.VacancySkills.Add(new VacancySkill
                    {
                        VacancyId = vacancy.Id,
                        SkillId = s.SkillId,
                        Level = s.Level,
                        YearsOfExperience = s.YearsOfExperience,
                        IsRequired = s.IsRequired
                    });
                }

                _db.SaveChanges();
            }
            return Ok(vacancy);
        }
    }
}
