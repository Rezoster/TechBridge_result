namespace TechBridge.Models
{
    public class Application
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public User? User { get; set; }

        public int VacancyId { get; set; }
        public Vacancy? Vacancy { get; set; }

        public ApplicationStatus Status { get; set; } = ApplicationStatus.Pending;

        public DateTime? InterviewDate { get; set; }
        public bool IsNotified { get; set; } = false;
    }
}
