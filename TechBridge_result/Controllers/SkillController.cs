using Microsoft.AspNetCore.Mvc;
using TechBridge.Data;
using TechBridge.Models;

namespace TechBridge.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SkillController : ControllerBase
    {
        private readonly AppDbContext _db;

        public SkillController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public IActionResult Get()
        {
            return Ok(_db.Skills.ToList());
        }

        [HttpPost]
        public IActionResult Create(Skill skill)
        {
            if (string.IsNullOrEmpty(skill.Name))
                return BadRequest("Name is required");

            var existing = _db.Skills.FirstOrDefault(s => s.Name == skill.Name);

            if (existing != null)
            {
                existing.Category = skill.Category; 
                _db.SaveChanges();
                return Ok(existing);
            }

            _db.Skills.Add(skill);
            _db.SaveChanges();

            return Ok(skill);
        }
    }
}