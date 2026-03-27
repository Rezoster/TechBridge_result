namespace TechBridge.Models
{
    public class HomeStatsDto
    {
        public int UsersCount { get; set; }
        public int CompaniesCount { get; set; }
        public int VacanciesCount { get; set; }

        public List<Company> SmallCompanies { get; set; }
        public List<Company> MediumCompanies { get; set; }
        public List<Company> LargeCompanies { get; set; }
    }
}
