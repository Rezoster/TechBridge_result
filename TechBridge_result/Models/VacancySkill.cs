using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;
using TechBridge.Models;

public class VacancySkill
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public int Id { get; set; }

    public int VacancyId { get; set; }
    [JsonIgnore]
    public Vacancy? Vacancy { get; set; }

    public int SkillId { get; set; }
    public Skill? Skill { get; set; }

    public bool IsRequired { get; set; }

    [Range(1, 5)]
    public int Level { get; set; }

    [Range(0, 50)]
    public int YearsOfExperience { get; set; }
}