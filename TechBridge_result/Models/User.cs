using TechBridge.Models;

public class User
{
    public int Id { get; set; }

    public string Email { get; set; }
    public string Password { get; set; }
    public UserRole Role { get; set; }
    public string? Phone { get; set; }
    public string FullName { get; set; }

    public string? Company { get; set; } // Удалить потом

    public int? CompanyId { get; set; }
    public Company? CompanyEntity { get; set; }

    public string? About { get; set; }

    public List<UserSkill> Skills { get; set; } = new();

    public bool IsApproved { get; set; } = false;
}