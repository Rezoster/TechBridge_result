namespace TechBridge.Data
{
    using Microsoft.EntityFrameworkCore;
    using TechBridge.Models;

    public class AppDbContext : DbContext
    {
        public DbSet<Event> Events { get; set; }
        public DbSet<Message> Messages { get; set; }
        public DbSet<FavoriteEvent> FavoriteEvents { get; set; }
        public DbSet<FavoriteVacancy> FavoriteVacancies { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<Vacancy> Vacancies { get; set; }
        public DbSet<VacancySkill> VacancySkills { get; set; }
        public DbSet<UserSkill> UserSkills { get; set; }
        public DbSet<Company> Companies { get; set; }
        public DbSet<Skill> Skills { get; set; }
        public DbSet<TechBridge.Models.Application> Applications { get; set; }

        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options) { }

        private List<Skill> GetSkills()
        {
            int id = 1;
            var skills = new List<Skill>();

            void Add(string[] names, SkillCategory category)
            {
                foreach (var name in names)
                {
                    skills.Add(new Skill
                    {
                        Id = id++,
                        Name = name,
                        Category = category
                    });
                }
            }

            // IT
            Add(new[]
            {
        "C#", ".NET", "Java", "Python", "JavaScript", "React", "SQL", "Docker", "Node.js", "ASP.NET"
    }, SkillCategory.IT);

            // Инженерия
            Add(new[]
            {
        "AutoCAD", "SolidWorks", "Программируемые логические контроллеры", "Робототехника", "MATLAB", "3D-моделирование",
        "Электротехника", "Механика", "Системы отопления", "Встраиваемые системы"
    }, SkillCategory.Engineering);

            // Строительство
            Add(new[]
            {
        "Плотницкие работы", "Сварка", "Сантехника", "Кровельные работы", "Бетонные работы", "Чтение чертежей", "Гипсокартон",
        "Техника безопасности", "Строительная техника", "Управление стройкой"
    }, SkillCategory.Construction);

            // Финансы
            Add(new[]
            {
        "Бухгалтерия", "Excel", "Бюджетирование", "Налоги","Аудит", "Финансовый анализ", "Прогнозирование",
        "Управление рисками", "Инвестиции", "1С"
    }, SkillCategory.Finance);

            // Право
            Add(new[]
            {
        "Договорное право", "Юридические исследования", "Судебная практика", "Комплаенс", "Корпоративное право",
        "Интеллектуальная собственность", "Переговоры по праву", "Составление документов", "Законодательство", "Анализ дел"
    }, SkillCategory.Law);

            // Маркетинг
            Add(new[]
            {
        "SEO", "SMM", "Контекстная реклама", "Аналитика маркетинга", "Брендинг", "Копирайтинг", "Email-маркетинг",
        "Исследование рынка", "Воронки продаж", "Контент-маркетинг"
    }, SkillCategory.Marketing);

            // Продажи
            Add(new[]
            {
        "Продажи", "CRM", "Лидогенерация", "Закрытие сделок", "B2B продажи", "B2C продажи", "Переговоры",
        "Дополнительные продажи", "Удержание клиентов", "Воронка продаж"
    }, SkillCategory.Sales);

            // Рекрутинг
            Add(new[]
            {
        "Подбор персонала", "Скрининг кандидатов", "HR", "Онбординг", "ATS системы", "Зарплатные процессы",
        "Поиск кандидатов", "Проведение интервью", "Обучение сотрудников", "HR-аналитика"
    }, SkillCategory.Recruiting);

            // Образование
            Add(new[]
            {
        "Преподавание", "Репетиторство", "Разработка программ", "Онлайн-обучение", "Оценка знаний", "Наставничество",
        "Планирование уроков", "Педагогика", "Управление классом", "EdTech"
    }, SkillCategory.Education);

            // Медицина
            Add(new[]
            {
        "Диагностика", "Медсестринство", "Хирургия", "Фармакология", "Первая помощь", "Терапия",
        "Радиология", "Экстренная помощь", "Уход за пациентами", "Медицинская документация"
    }, SkillCategory.Medicine);

            // Логистика
            Add(new[]
            {
        "Логистика", "Склад", "Управление запасами", "Доставка", "Маршрутизация", "Закупки",
        "Цепочки поставок", "Грузоперевозки", "Распределение", "Планирование"
    }, SkillCategory.Logistics);

            // Сервис
            Add(new[]
            {
        "Обслуживание клиентов", "Уборка", "Готовка", "Бариста", "Ресепшн", "Гостиничный сервис",
        "Работа с кассой", "Техобслуживание", "Поддержка клиентов", "Хаускипинг"
    }, SkillCategory.Service);

            return skills;
        }


        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Skill>().HasData(GetSkills());
            modelBuilder.Entity<Company>()
                .HasOne(c => c.User)
                .WithOne(u => u.CompanyEntity)
                .HasForeignKey<Company>(c => c.UserId);
        }
    }
}


