namespace TechBridge.Controllers
{
    using Microsoft.AspNetCore.Mvc;
    using Microsoft.EntityFrameworkCore;
    using System.Linq;
    using TechBridge.Data;
    using TechBridge.Models;

    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _db;

        public AuthController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet("user/{id}")]
        public IActionResult GetUser(int id)
        {
            var user = _db.Users.Find(id);

            if (user == null)
                return NotFound();

            return Ok(user);
        }

        [HttpPost("register")]
        public IActionResult Register(User user)
        {
            if (user.Role == UserRole.Admin)
                return BadRequest("Нельзя зарегистрировать администратора");
            if (_db.Users.Any(u => u.Email == user.Email))
                return BadRequest("Email уже используется");
            _db.Users.Add(user);
            if (user.Role == UserRole.Recruiter && !string.IsNullOrEmpty(user.Company))
            {
                var company = new Company
                {
                    Name = user.Company
                };

                _db.Companies.Add(company);
                _db.SaveChanges();

                user.CompanyId = company.Id;
            }
            _db.SaveChanges();
            return Ok(user);
        }

        [HttpPost("login")]
        public IActionResult Login(LoginRequest loginUser)
        {
            var user = _db.Users.FirstOrDefault(u =>
                u.Email.ToLower().Trim() == loginUser.Email.ToLower().Trim() &&
                u.Password == loginUser.Password);

            if (user == null)
                return Unauthorized("Неверный логин или пароль");

            if (user.Role != loginUser.Role)
            {
                return BadRequest(new
                {
                    message = "Неверная роль",
                    actualRole = user.Role
                });
            }

            return Ok(user);
        }
    }
}
