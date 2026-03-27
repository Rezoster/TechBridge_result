using Microsoft.AspNetCore.Mvc;
using TechBridge.Data;
using TechBridge.Models;

[ApiController]
[Route("api/admin")]
public class AdminController : ControllerBase
{
    private readonly AppDbContext _db;

    public AdminController(AppDbContext db)
    {
        _db = db;
    }

    // получить неподтверждённых рекрутёров
    [HttpGet("recruiters")]
    public IActionResult GetRecruiters()
    {
        var recruiters = _db.Users
            .Where(u => u.Role == UserRole.Recruiter && !u.IsApproved)
            .ToList();

        return Ok(recruiters);
    }

    [HttpPost("approve/{id}")]
    public IActionResult Approve(int id)
    {
        var user = _db.Users.Find(id);

        if (user == null)
            return NotFound();

        user.IsApproved = true;
        _db.SaveChanges();

        return Ok(user);
    }
}