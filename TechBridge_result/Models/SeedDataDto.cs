namespace TechBridge.Models
{
    public class SeedDataDto
    {
        public List<User> Users { get; set; } = new();
        public List<Vacancy> Vacancies { get; set; } = new();
        public List<VacancySkill> VacancySkills { get; set; } = new();
        public List<Application> Applications { get; set; } = new();
        public List<Event> Events { get; set; } = new();
    }
}
