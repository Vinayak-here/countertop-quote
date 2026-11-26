using System.ComponentModel.DataAnnotations;

namespace CounterQuote.Api.Models;

public class Job
{
    public int Id { get; set; }

    [Required]
    public string CustomerName { get; set; } = "";

    public string Material { get; set; } = "";

    /// <summary>The counter drawing and options as JSON. The frontend owns its shape. Empty until first saved.</summary>
    public string Design { get; set; } = "";

    /// <summary>Total of the last saved quote, so the jobs list can show it.</summary>
    public decimal QuoteTotal { get; set; }

    public DateTime CreatedDate { get; set; }
}