using CounterQuote.Api.Controllers;
using CounterQuote.Api.Data;
using CounterQuote.Api.Models;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace CounterQuote.Api.Tests;

public class JobsControllerTests : IDisposable
{
    private readonly SqliteConnection _connection = new("Data Source=:memory:");

    public JobsControllerTests()
    {
        _connection.Open();
        using AppDbContext db = CreateDb();
        db.Database.Migrate();
    }

    public void Dispose() => _connection.Dispose();

    private AppDbContext CreateDb() => new(new DbContextOptionsBuilder<AppDbContext>().UseSqlite(_connection).Options);

    [Fact]
    public async Task Created_job_can_be_read_back()
    {
        using (AppDbContext db = CreateDb())
            await new JobsController(db).Create(new Job { CustomerName = "Rivera", Material = "Quartz" });

        using AppDbContext readDb = CreateDb();
        Job job = Assert.Single(await new JobsController(readDb).GetAll());
        Assert.Equal("Rivera", job.CustomerName);
        Assert.Equal("Quartz", job.Material);
    }

    [Fact]
    public async Task Design_and_quote_total_are_saved()
    {
        const string design = """{"shape":"L","lengths":[144,96],"depth":25.5}""";
        using (AppDbContext db = CreateDb())
        {
            db.Jobs.Add(new Job { CustomerName = "Rivera", Material = "Granite", CreatedDate = DateTime.UtcNow });
            db.SaveChanges();
            int id = db.Jobs.Single().Id;

            await new JobsController(db).Update(id, new Job
            {
                CustomerName = "Rivera",
                Material = "Granite",
                Design = design,
                QuoteTotal = 2290m,
            });
        }

        using AppDbContext readDb = CreateDb();
        Job job = readDb.Jobs.Single();
        Assert.Equal(design, job.Design);
        Assert.Equal(2290m, job.QuoteTotal);
    }
}
