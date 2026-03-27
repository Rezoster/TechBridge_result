using System.Text.Json.Serialization;

namespace TechBridge.Models
{
    public class Vacancy
    {
        public int Id { get; set; }

        public string Title { get; set; }
        public string Description { get; set; }
        public DateTime CreatedAt { get; set; }
        public string? Company { get; set; }
        public string City { get; set; }

        public double Latitude { get; set; }
        public double Longitude { get; set; }

        // зарплата
        public int? SalaryFrom { get; set; }
        public int? SalaryTo { get; set; }
        public Currency Currency { get; set; }

        // формат
        public WorkFormat WorkFormat { get; set; }
        public string? Address { get; set; }

        // занятость
        public EmploymentType EmploymentType { get; set; }
        public int? HoursPerDay { get; set; }
        public TimeSpan? StartTime { get; set; }
        
        [JsonIgnore]
        public User? User { get; set; }
        public int UserId { get; set; }

        public List<VacancySkill> Skills { get; set; }
    }
}
