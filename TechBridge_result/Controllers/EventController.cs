using Microsoft.AspNetCore.Mvc;
using TechBridge.Data;
using TechBridge.Models;

namespace TechBridge.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EventController : ControllerBase
    {
        private readonly AppDbContext _db;

        public EventController(AppDbContext db)
        {
            _db = db;
        }

        [HttpDelete("{id}")]
        public IActionResult Delete(int id, int userId)
        {
            var e = _db.Events.FirstOrDefault(x => x.Id == id && x.UserId == userId);

            if (e == null)
                return NotFound();

            _db.Events.Remove(e);
            _db.SaveChanges();

            return Ok();
        }

        [HttpPut]
        public IActionResult Update([FromBody] CreateEventDto dto, int id)
        {
            var e = _db.Events.FirstOrDefault(x => x.Id == id && x.UserId == dto.UserId);

            if (e == null)
                return NotFound();

            e.Title = dto.Title;
            e.Description = dto.Description;
            e.Location = dto.Location;
            e.Link = dto.Link;
            e.StartAt = dto.StartAt;
            e.DurationHours = dto.DurationHours;
            e.DurationMinutes = dto.DurationMinutes;

            _db.SaveChanges();

            return Ok();
        }

        [HttpPost]
        public IActionResult Create([FromBody] CreateEventDto dto)
        {
            if (dto.Description.Length > 1000)
                return BadRequest("Максимум 1000 символов");

            var e = new Event
            {
                Title = dto.Title,
                Description = dto.Description,
                Location = dto.Location,
                Link = dto.Link,
                StartAt = dto.StartAt,
                DurationHours = dto.DurationHours,
                DurationMinutes = dto.DurationMinutes,
                UserId = dto.UserId
            };

            _db.Events.Add(e);
            _db.SaveChanges();

            return Ok();
        }

        [HttpGet]
        public IActionResult GetAll()
        {
            var data = _db.Events
                .Select(e => new
                {
                    e.UserId,
                    e.Id,
                    e.Title,
                    e.Description,
                    e.Location,
                    e.Link,
                    e.StartAt,
                    e.DurationHours,
                    e.DurationMinutes
                })
                .ToList();

            return Ok(data);
        }
    }
}
