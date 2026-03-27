using Microsoft.AspNetCore.Mvc;
using TechBridge.Data;
using TechBridge.Models;
using Microsoft.EntityFrameworkCore;

namespace TechBridge.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MessageController : ControllerBase
    {
        private readonly AppDbContext _context;

        public MessageController(AppDbContext context)
        {
            _context = context;
        }

        // отправка
        [HttpPost]
        public async Task<IActionResult> Send(Message msg)
        {
            var app = await _context.Applications.FindAsync(msg.ApplicationId);

            if (app == null ||
               (app.Status != ApplicationStatus.Accepted &&
                app.Status != ApplicationStatus.Interview))
            {
                return BadRequest("Chat not allowed");
            }

            msg.CreatedAt = DateTime.UtcNow;

            _context.Messages.Add(msg);
            await _context.SaveChangesAsync();

            return Ok();
        }

        // получить чат по отклику
        [HttpGet("{applicationId}")]
        public async Task<IActionResult> Get(int applicationId)
        {
            var messages = await _context.Messages
                .Where(m => m.ApplicationId == applicationId)
                .OrderBy(m => m.CreatedAt)
                .ToListAsync();

            return Ok(messages);
        }
    }
}
