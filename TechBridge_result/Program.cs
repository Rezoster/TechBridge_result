using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using TechBridge.Data;
using TechBridge.Models;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler =
            System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite("Data Source=techbridge.db"));

builder.Services.AddCors(options =>
{
    options.AddPolicy("all",
        policy => policy.AllowAnyHeader().AllowAnyMethod().AllowAnyOrigin());
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseRouting();
app.UseCors("all");
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapControllers();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}


using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();

    if (!db.Users.Any())
    {
        var path = Path.Combine(AppContext.BaseDirectory, "seed.json");

        if (!File.Exists(path))
        {
            Console.WriteLine("❌ seed.json not found");
        }
        else
        {
            Console.WriteLine("📦 Loading seed.json...");

            var json = File.ReadAllText(path);

            var options = new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            };

            var seed = JsonSerializer.Deserialize<SeedDataDto>(json, options);

            if (seed == null)
            {
                Console.WriteLine("❌ Failed to deserialize seed.json");
            }
            else
            {
                // 1. Users
                db.Users.AddRange(seed.Users);
                db.SaveChanges();

                // 2. Vacancies
                db.Vacancies.AddRange(seed.Vacancies);
                db.SaveChanges();

                // 3. VacancySkills
                db.VacancySkills.AddRange(seed.VacancySkills);
                db.SaveChanges();

                // 4. Applications
                db.Applications.AddRange(seed.Applications);
                db.SaveChanges();

                // 5. Events
                db.Events.AddRange(seed.Events);
                db.SaveChanges();

                Console.WriteLine("✅ Seed completed");
            }
        }
    }
}

app.Run();