using System.Text.Json.Serialization;

namespace TechBridge.Models
{
    public class Company
    {
        public int Id { get; set; }

        public string Name { get; set; }

        public CompanySize Size { get; set; }

        public int? Founded { get; set; }

        public string? Location { get; set; }

        public string? Description { get; set; }

        public int UserId { get; set; }
        [JsonIgnore]
        public User? User { get; set; }
    }
}
