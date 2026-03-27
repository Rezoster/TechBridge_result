namespace TechBridge.Models
{
    using System.ComponentModel.DataAnnotations;

    public class Message
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();

        public int ApplicationId { get; set; }

        public int SenderId { get; set; }
        public int ReceiverId { get; set; }

        public string Text { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
