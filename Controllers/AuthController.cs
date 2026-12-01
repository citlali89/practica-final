
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using MiWebAPI.Data;
using MiWebAPI.Models;

namespace MiWebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly UsuarioData _usuarioData;
        private readonly IPasswordHasher<UsuarioSistema> _passwordHasher;

        public AuthController(
            UsuarioData usuarioData,
            IPasswordHasher<UsuarioSistema> passwordHasher)
        {
            _usuarioData = usuarioData;
            _passwordHasher = passwordHasher;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(
            [FromBody] LoginRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Correo) ||
                string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new
                {
                    isSuccess = false,
                    numeroError = 400,
                    respuesta = "Ingresa tu correo y contraseña."
                });
            }

            string correo = request.Correo.Trim();

            UsuarioSistema? usuario =
                await _usuarioData.ObtenerPorCorreo(correo);

            if (usuario == null ||
                !usuario.Activo ||
                _passwordHasher.VerifyHashedPassword(
                    usuario,
                    usuario.PasswordHash,
                    request.Password
                ) == PasswordVerificationResult.Failed)
            {
                return Unauthorized(new
                {
                    isSuccess = false,
                    numeroError = 401,
                    respuesta = "Correo o contraseña incorrectos."
                });
            }

            return Ok(new
            {
                isSuccess = true,
                numeroError = 0,
                respuesta = "Inicio de sesión correcto.",
                usuario = new
                {
                    idUsuario = usuario.IdUsuario,
                    nombre = usuario.NombreCompleto,
                    correo = usuario.Correo,
                    rol = usuario.Rol,
                    idDocente = usuario.IdDocente
                }
            });
        }
    }
}
