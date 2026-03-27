using Microsoft.AspNetCore.Mvc;
using TechBridge.Data;
using TechBridge.Models;

namespace TechBridge.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FavoriteController : ControllerBase
    {
        private readonly AppDbContext _db;

        public FavoriteController(AppDbContext db)
        {
            _db = db;
        }

        [HttpPost]
        public IActionResult Add([FromBody] FavoriteVacancy dto)
        {
            if (_db.FavoriteVacancies.Any(f =>
                f.UserId == dto.UserId && f.VacancyId == dto.VacancyId))
                return BadRequest("Уже в избранном");

            _db.FavoriteVacancies.Add(dto);
            _db.SaveChanges();

            return Ok();
        }

        [HttpGet("{userId}")]
        public IActionResult Get(int userId)
        {
            var data = _db.FavoriteVacancies
                .Where(f => f.UserId == userId)
                .Join(_db.Vacancies,
                    f => f.VacancyId,
                    v => v.Id,
                    (f, v) => new
                    {
                        v.Id,
                        v.Title,
                        v.City,
                        v.SalaryFrom,
                        v.SalaryTo
                    })
                .ToList();

            return Ok(data);
        }

        [HttpDelete]
        public IActionResult Remove(int userId, int vacancyId)
        {
            var fav = _db.FavoriteVacancies
                .FirstOrDefault(f => f.UserId == userId && f.VacancyId == vacancyId);

            if (fav == null)
                return NotFound();

            _db.FavoriteVacancies.Remove(fav);
            _db.SaveChanges();

            return Ok();
        }
    }
}
