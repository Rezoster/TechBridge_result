namespace TechBridge.Models
{
    public class UpdateApplicationStatusDto
    {
        public int ApplicationId { get; set; }
        public ApplicationStatus Status { get; set; }
    }
}
