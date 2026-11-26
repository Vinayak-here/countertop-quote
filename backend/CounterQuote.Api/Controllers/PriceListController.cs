using Microsoft.AspNetCore.Mvc;

namespace CounterQuote.Api.Controllers;

public record PriceItem(string Name, decimal Rate);

/// <summary>The shop's prices, read from the "PriceList" section of appsettings.json.</summary>
public class PriceList
{
    public List<PriceItem> Materials { get; set; } = [];
    public List<PriceItem> Edges { get; set; } = [];
    public decimal SinkCutout { get; set; }
    public decimal RoundedCorner { get; set; }
}

[ApiController]
[Route("api/price-list")]
public class PriceListController(IConfiguration config) : ControllerBase
{
    [HttpGet]
    public PriceList Get() => config.GetSection("PriceList").Get<PriceList>() ?? new PriceList();
}