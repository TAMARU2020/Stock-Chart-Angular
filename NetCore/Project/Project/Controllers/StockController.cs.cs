using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Net.Http;
using System.Threading.Tasks;

namespace StockPriceApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StockController : ControllerBase
    {
       // private readonly string apiKey = "FD06YKR4YE03WFK1";
        private readonly string apiKey = "0WKI3JFMQSTPT2GG";

       [HttpGet("history/{symbol}")]
        public async Task<IActionResult> GetStockHistory(string symbol, [FromQuery] int days = 7)
        {
            try
            {
                Console.WriteLine($"Symbol: {symbol}");

                string url = $"https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol={symbol}&apikey={apiKey}";

                using (HttpClient client = new HttpClient())
                {
                    var response = await client.GetStringAsync(url);
                    Console.WriteLine(response);
                    dynamic data = JsonConvert.DeserializeObject(response);

                    if (data["Time Series (Daily)"] == null)
                        return BadRequest("אין נתונים זמינים לסימול הזה או שהגעת למכסת שימוש יומית.");

                    var timeSeries = data["Time Series (Daily)"];
                    var result = new List<(DateTime date, string closingPrice)>();

                    DateTime today = DateTime.Today;
                    DateTime fromDate = today.AddDays(-days);

                    foreach (var item in timeSeries)
                    {
                        string dateStr = item.Name;
                        DateTime date = DateTime.Parse(dateStr);

                        if (date >= fromDate)
                        {
                            string close = item.Value["4. close"].ToString();
                            result.Add((date, close));
                        }
                    }

                    // מיון לפי תאריך עולה
                    var sorted = result.OrderBy(x => x.date).Select(x => new
                    {
                        date = x.date.ToString("yyyy-MM-dd"),
                        closingPrice = x.closingPrice
                    });

                    return Ok(new
                    {
                        symbol,
                        fromDate = fromDate.ToString("yyyy-MM-dd"),
                        toDate = today.ToString("yyyy-MM-dd"),
                        prices = sorted
                    });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"שגיאה פנימית בשרת: {ex.Message}");
            }
        }

    }
}
