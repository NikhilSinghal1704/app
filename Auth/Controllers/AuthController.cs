using Auth.DTOs;
using Auth.Entities;
using Auth.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;

namespace Auth.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly UserDbContext DbContext;
        private readonly IConfiguration config;
        private readonly PasswordHasher<User> hasher;

        public AuthController(UserDbContext context, IConfiguration configuration)
        {
            DbContext = context;
            config = configuration;
            hasher = new PasswordHasher<User>();
        }

        [HttpPost("register")]
        public ActionResult<User> Register(UserDto request)
        {
            if (DbContext.Users.Any(u => u.Username == request.UserName))
                return BadRequest("User already exists");

            var user = new User
            {
                Username = request.UserName
            };

            user.Password = hasher.HashPassword(user, request.Password);

            DbContext.Users.Add(user);
            DbContext.SaveChanges();

            return CreatedAtAction(nameof(GetUser), new { id = user.Id }, new { user.Id, user.Username });
        }

        [HttpPost("login")]
        public ActionResult<string> Login(UserDto request)
        {
            var user = DbContext.Users.FirstOrDefault(u => u.Username == request.UserName);
            if (user == null) return BadRequest("User not found");

            var check = hasher.VerifyHashedPassword(user, user.Password, request.Password);
            if (check == PasswordVerificationResult.Failed) return BadRequest("Wrong Password");

            string token = CreateToken(user);
            return Ok(new { token });
        }

        [HttpGet("{id}")]
        public ActionResult<User> GetUser(int id)
        {
            var user = DbContext.Users.Find(id);
            if (user == null) return NotFound();
            return Ok(new { user.Id, user.Username });
        }

        [HttpGet("protected")]
        [Authorize]
        public ActionResult<string> Protected()
        {
            return Ok($"Hello {User.Identity?.Name}, you are authenticated.");
        }

        private string CreateToken(User user)
        {
            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString())
            };

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(config.GetValue<string>("AppSettings:Token") ?? string.Empty)
            );

            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha512);

            var tokenDescriptor = new JwtSecurityToken(
                issuer: config.GetValue<string>("AppSettings:Issuer"),
                audience: config.GetValue<string>("AppSettings:Audience"),
                claims: claims,
                expires: DateTime.UtcNow.AddDays(1),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(tokenDescriptor);
        }
    }
}
