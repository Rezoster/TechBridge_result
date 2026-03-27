namespace TechBridge.Controllers
{
    using Microsoft.AspNetCore.Mvc;
    using Microsoft.EntityFrameworkCore;
    using System.Linq;
    using TechBridge.Data;
    using TechBridge.Models;

    [ApiController]
    [Route("api/[controller]")]
    public class ApplicationController : ControllerBase
    {
        private readonly AppDbContext _db;

        public ApplicationController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet("vacancy/{vacancyId}/candidates")]
        public async Task<IActionResult> GetCandidatesForVacancy(int vacancyId)
        {
            var apps = await _db.Applications
                .Where(a => a.VacancyId == vacancyId)
                .Include(a => a.User)
                    .ThenInclude(u => u.Skills)
                        .ThenInclude(us => us.Skill)
                .ToListAsync();

            var result = apps.Select(a => new
            {
                userId = a.User.Id,
                email = a.User.Email,
                about = a.User.About,
                phone = a.User.Phone,
                status = a.Status,

                skills = a.User.Skills.Select(s => new
                {
                    name = s.Skill.Name,
                    level = s.Level
                })
            });

            return Ok(result);
        }

        [HttpPost("apply")]
        public IActionResult Apply([FromBody] ApplyDto dto)
        {
            Console.WriteLine($"DTO: userId={dto.UserId}, vacancyId={dto.VacancyId}");
            if (dto == null)
                return BadRequest("DTO null");

            if (dto.UserId == 0 || dto.VacancyId == 0)
                return BadRequest("Неверные данные");

            var exists = _db.Applications
                .Any(a => a.UserId == dto.UserId && a.VacancyId == dto.VacancyId);

            if (exists)
                return BadRequest("Уже откликнулся");

            var app = new Application
            {
                UserId = dto.UserId,
                VacancyId = dto.VacancyId,
                Status = ApplicationStatus.Pending,
                IsNotified = false
            };

            _db.Applications.Add(app);
            _db.SaveChanges();

            return Ok();
        }

        [HttpGet("recruiter/{userId}")]
        public IActionResult GetForRecruiter(int userId)
        {
            var apps = _db.Applications
                .Include(a => a.User)
                .Include(a => a.Vacancy)
                .ThenInclude(v => v.User)
                .Where(a => a.Vacancy.UserId == userId)
                .Select(a => new
                {
                    id = a.Id,
                    candidateName = a.User.FullName,
                    candidateId = a.User.Id, 
                    vacancyTitle = a.Vacancy.Title,
                    status = a.Status,

                    candidatePhone =
        (a.Status == ApplicationStatus.Interview ||
         a.Status == ApplicationStatus.Accepted)
        ? a.User.Phone
        : null
                });

            return Ok(apps);
        }

        [HttpPost("status")]
        [HttpPost("update-status")]
        public IActionResult UpdateStatus([FromBody] UpdateApplicationStatusDto dto)
        {
            var app = _db.Applications.FirstOrDefault(a => a.Id == dto.ApplicationId);

            if (app == null)
                return NotFound();

            app.Status = dto.Status;
            app.IsNotified = false;

            if (dto.Status == ApplicationStatus.Interview)
                app.InterviewDate = DateTime.UtcNow;

            if (dto.Status != ApplicationStatus.Interview)
                app.InterviewDate = null;

            _db.SaveChanges();

            return Ok();
        }

        [HttpGet("vacancy/{vacancyId}")]
        public IActionResult GetByVacancy(int vacancyId)
        {
            var now = DateTime.UtcNow;
            var expired = _db.Applications
                .Where(a => a.Status == ApplicationStatus.Interview &&
                            a.InterviewDate != null &&
                            a.InterviewDate.Value.AddMonths(3) < now)
                .ToList();

            foreach (var app in expired)
            {
                app.Status = ApplicationStatus.Rejected;
                app.IsNotified = false;
            }

            _db.SaveChanges();

            var apps = _db.Applications
                .Where(a => a.VacancyId == vacancyId)
                .Select(a => new
                {
                    a.Id,
                    a.UserId,
                    a.Status
                })
                .ToList();

            return Ok(apps);
        }

        [HttpGet("notifications/{userId}")]
        public IActionResult GetNotifications(int userId)
        {
            UpdateExpired();

            var user = _db.Users.Find(userId);

            if (user == null)
                return NotFound();

            if (user.Role == UserRole.Candidate)
            {
                var data = _db.Applications
                    .Where(a => a.UserId == userId)
                    .Include(a => a.Vacancy)
                    .Select(a => new
                    {
                        text = $"[{a.Status}] {a.Vacancy.Title}",
                        date = a.Id
                    })
                    .OrderByDescending(x => x.date)
                    .ToList();

                return Ok(data);
            }

            if (user.Role == UserRole.Recruiter)
            {
                var data = _db.Applications
                    .Include(a => a.Vacancy)
                    .Include(a => a.User)
                    .Where(a => a.Vacancy.UserId == userId)
                    .Select(a => new
                    {
                        text = $"{a.User.FullName} → {a.Vacancy.Title} [{a.Status}]",
                        date = a.Id
                    })
                    .OrderByDescending(x => x.date)
                    .ToList();

                return Ok(data);
            }

            return Ok();
        }

        public IActionResult MarkAsRead([FromBody] List<int> ids)
        {
            var apps = _db.Applications.Where(a => ids.Contains(a.Id)).ToList();

            foreach (var a in apps)
                a.IsNotified = true;

            _db.SaveChanges();

            return Ok();
        }

        private void UpdateExpired()
        {
            var now = DateTime.UtcNow;

            var expired = _db.Applications
                .Where(a => a.Status == ApplicationStatus.Interview &&
                            a.InterviewDate != null &&
                            a.InterviewDate.Value.AddMonths(3) < now)
                .ToList();

            foreach (var app in expired)
            {
                app.Status = ApplicationStatus.Rejected;
                app.IsNotified = false;
            }

            _db.SaveChanges();
        }

        [HttpGet("user-full/{userId}")]
        public IActionResult GetUserApplicationsFull(int userId)
        {
            var apps = _db.Applications
                .Where(a => a.UserId == userId)
                .Include(a => a.Vacancy)
                .ThenInclude(v => v.User)
                .ToList();

            var result = apps.Select(a => new
            {
                id = a.Id,
                status = a.Status,
                vacancy = new
                {
                    id = a.Vacancy.Id,
                    title = a.Vacancy.Title,
                    city = a.Vacancy.City,
                    salaryFrom = a.Vacancy.SalaryFrom,
                    salaryTo = a.Vacancy.SalaryTo,

                    recruiterPhone =
                        (a.Status == ApplicationStatus.Interview ||
                        a.Status == ApplicationStatus.Accepted)
                        ? _db.Users
                            .Where(u => u.Id == a.Vacancy.UserId)
                            .Select(u => u.Phone)
                            .FirstOrDefault()
                        : null
                }
            });

            return Ok(result);
        }
    }
}
