using Microsoft.AspNetCore.Mvc;
using TechBridge.Data;
using TechBridge.Models;

namespace TechBridge.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FavoriteEventController : ControllerBase
    {
        private readonly AppDbContext _db;

        public FavoriteEventController(AppDbContext db)
        {
            _db = db;
        }

        [HttpPost]
        public IActionResult Add([FromBody] FavoriteEvent dto)
        {
            if (_db.FavoriteEvents.Any(f =>
                f.UserId == dto.UserId && f.EventId == dto.EventId))
                return BadRequest("Уже в избранном");

            _db.FavoriteEvents.Add(dto);
            _db.SaveChanges();

            return Ok();
        }

        [HttpGet("{userId}")]
        public IActionResult Get(int userId)
        {
            var data = _db.FavoriteEvents
                .Where(f => f.UserId == userId)
                .Join(_db.Events,
                    f => f.EventId,
                    e => e.Id,
                    (f, e) => new
                    {
                        e.Id,
                        e.Title,
                        e.Description,
                        e.StartAt
                    })
                .ToList();

            return Ok(data);
        }
    }
}
