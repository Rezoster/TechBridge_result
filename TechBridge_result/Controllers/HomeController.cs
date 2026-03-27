namespace TechBridge.Controllers
{
    using Microsoft.AspNetCore.Mvc;
    using Microsoft.EntityFrameworkCore;
    using TechBridge.Data;
    using TechBridge.Models;

    [ApiController]
    [Route("api/[controller]")]
    public class HomeController : ControllerBase
    {
        private readonly AppDbContext _context;

        public HomeController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var usersCount = await _context.Users.CountAsync();
            var vacanciesCount = await _context.Vacancies.CountAsync();

            // 🔥 считаем компании как уникальные строки
            var companies = await _context.Vacancies
                .Where(v => v.Company != null)
                .GroupBy(v => v.Company)
                .Select(g => new
                {
                    Name = g.Key,
                    VacancyCount = g.Count()
                })
                .ToListAsync();

            var companiesCount = companies.Count;

            var small = companies
                .Where(c => c.VacancyCount <= 10)
                .OrderByDescending(c => c.VacancyCount)
                .Take(3)
                .ToList();

            var medium = companies
                .Where(c => c.VacancyCount > 10 && c.VacancyCount <= 15)
                .OrderByDescending(c => c.VacancyCount)
                .Take(3)
                .ToList();

            var large = companies
                .Where(c => c.VacancyCount > 15)
                .OrderByDescending(c => c.VacancyCount)
                .Take(3)
                .ToList();

            return Ok(new
            {
                usersCount,
                companiesCount,
                vacanciesCount,
                smallCompanies = small,
                mediumCompanies = medium,
                largeCompanies = large
            });
        }
    }
}
