namespace TechBridge.Controllers
{
    using Microsoft.AspNetCore.Mvc;
    using Microsoft.EntityFrameworkCore;
    using TechBridge.Data;
    using TechBridge.Models;

    [ApiController]
    [Route("api/[controller]")]
    public class ProfileController : ControllerBase
    {
        private readonly AppDbContext _db;

        public ProfileController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet("{userId}")]
        public IActionResult GetProfile(int userId)
        {
            var user = _db.Users
                .Include(u => u.Skills)
                .ThenInclude(us => us.Skill)
                .Include(u => u.CompanyEntity) 
                .FirstOrDefault(u => u.Id == userId);

            if (user == null)
                return NotFound();

            return Ok(new
            {
                user.Id,
                user.Email,
                user.FullName,
                user.Role,
                user.IsApproved,
                user.About,
                Phone = user.Phone,
                companyEntity = user.CompanyEntity == null ? null : new
                {
                    user.CompanyEntity.Name,
                    user.CompanyEntity.Size,
                    user.CompanyEntity.Founded,
                    user.CompanyEntity.Location,
                    user.CompanyEntity.Description
                },
                skills = user.Skills.Select(s => new
                {
                    skillId = s.SkillId,
                    name = s.Skill.Name,
                    level = s.Level,
                    isLearning = s.IsLearning
                })
            });

        }

        [HttpPost("about")]
        public IActionResult UpdateAbout(int userId, [FromBody] string about)
        {
            if (about.Length > 1000)
                return BadRequest("Максимум 1000 символов");

            var user = _db.Users.Find(userId);
            if (user == null) return NotFound();

            user.About = about;
            _db.SaveChanges();

            return Ok(user);
        }

        [HttpPost("phone")]
        public IActionResult SavePhone(int userId, [FromBody] string phone)
        {
            var user = _db.Users.Find(userId);

            if (user == null)
                return NotFound();

            user.Phone = phone;
            _db.SaveChanges();

            return Ok();
        }

        [HttpPost("skills")]
        public IActionResult UpdateSkills(int userId, List<UserSkillDto> skills)
        {
            var user = _db.Users
                .Include(u => u.Skills)
                .FirstOrDefault(u => u.Id == userId);

            if (user == null)
                return NotFound();

            var oldSkills = _db.UserSkills.Where(s => s.UserId == userId).ToList();
            _db.UserSkills.RemoveRange(oldSkills);

            var newSkills = skills.Select(s => new UserSkill
            {
                UserId = user.Id,
                SkillId = s.SkillId,
                Level = s.Level,
                IsLearning = s.IsLearning
            });

            _db.UserSkills.AddRange(newSkills);

            _db.SaveChanges();

            return Ok();
        }

        [HttpPost("company")]
        public IActionResult SaveCompany(int userId, [FromBody] Company model)
        {
            var user = _db.Users
                .Include(u => u.CompanyEntity)
                .FirstOrDefault(u => u.Id == userId);

            if (user == null) return NotFound();

            if (user.CompanyEntity != null)
            {
                user.CompanyEntity.Name = model.Name;
                user.CompanyEntity.Size = model.Size;
                user.CompanyEntity.Founded = model.Founded;
                user.CompanyEntity.Location = model.Location;
                user.CompanyEntity.Description = model.Description;
            }
            else
            {
                model.UserId = userId;
                if (string.IsNullOrWhiteSpace(model.Name))
                    model.Name = "Без названия";
                _db.Companies.Add(model);
            }

            _db.SaveChanges();

            return Ok();
        }

        [HttpGet("my-vacancies/{userId}")]
        public IActionResult GetMyVacancies(int userId)
        {
            var vacancies = _db.Vacancies
                .Where(v => v.UserId == userId)
                .Select(v => new
                {
                    v.Id,
                    v.Title,
                    v.City,
                    v.SalaryFrom,
                    v.SalaryTo
                })
                .ToList();

            return Ok(vacancies);
        }
    }
}
