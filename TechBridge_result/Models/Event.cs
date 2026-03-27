namespace TechBridge.Models
{
    public class Event
    {
        public int Id { get; set; }

        public string Title { get; set; }

        public string Description { get; set; }

        public string? Location { get; set; } 
        public string? Link { get; set; }     

        public DateTime StartAt { get; set; }

        public int DurationHours { get; set; }
        public int DurationMinutes { get; set; }

        public int UserId { get; set; } // кто создал
    }
}
