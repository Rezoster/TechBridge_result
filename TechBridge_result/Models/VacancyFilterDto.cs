namespace TechBridge.Models
{
    public class VacancyFilterDto
    {
        public List<int>? IncludeSkillIds { get; set; }
        public List<int>? ExcludeSkillIds { get; set; }

        public List<WorkFormat>? IncludeWorkFormats { get; set; }
        public List<WorkFormat>? ExcludeWorkFormats { get; set; }

        public string? SortBy { get; set; } // date | salary
        public string? SortOrder { get; set; } // asc | desc

        public List<EmploymentType>? IncludeEmploymentTypes { get; set; }
        public List<EmploymentType>? ExcludeEmploymentTypes { get; set; }

        public int? CategoryId { get; set; }

        public int? MinSalary { get; set; }
        public int? MaxSalary { get; set; }
    }
}