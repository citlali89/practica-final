
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using MiWebAPI.Data;
using MiWebAPI.Models;
using System.Data.SqlClient;

namespace MiWebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UsuarioController : ControllerBase
    {
        private readonly UsuarioData _usuarioData;
        private readonly DocenteData _docenteData;
        private readonly IPasswordHasher<UsuarioSistema> _passwordHasher;

        public UsuarioController(
            UsuarioData usuarioData,
            DocenteData docenteData,
            IPasswordHasher<UsuarioSistema> passwordHasher)
        {
            _usuarioData = usuarioData;
            _docenteData = docenteData;
            _passwordHasher = passwordHasher;
        }

        // Consultar usuarios
        [HttpGet("Lista")]
        public async Task<IActionResult> Lista()
        {
            var usuarios = await _usuarioData.Lista();

            var resultado = usuarios.Select(usuario => new
            {
                usuario.IdUsuario,
                usuario.NombreCompleto,
                usuario.Correo,
                usuario.Rol,
                usuario.Activo,
                usuario.IdDocente
            });

            return Ok(resultado);
        }

        // Crear cuenta
        [HttpPost]
        public async Task<IActionResult> Crear(
            [FromBody] CrearUsuarioRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.NombreCompleto) ||
                string.IsNullOrWhiteSpace(request.Correo) ||
                string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new
                {
                    isSuccess = false,
                    respuesta = "Completa todos los campos obligatorios."
                });
            }

            string correo = request.Correo.Trim();

            if (correo.Length > 300 ||
                !System.Text.RegularExpressions.Regex.IsMatch(
                    correo, @"^[^\s@]+@[^\s@]+\.[^\s@]+$"))
            {
                return BadRequest(new
                {
                    isSuccess = false,
                    respuesta = "Ingresa un correo válido."
                });
            }

            if (request.Password.Length < 8 ||
                request.Password.Length > 128)
            {
                return BadRequest(new
                {
                    isSuccess = false,
                    respuesta = "La contraseña debe tener entre 8 y 128 caracteres."
                });
            }

            if (request.Rol != "Secretaria" &&
                request.Rol != "Docente")
            {
                return BadRequest(new
                {
                    isSuccess = false,
                    respuesta = "Selecciona un rol válido."
                });
            }

            UsuarioSistema? existente =
                await _usuarioData.ObtenerPorCorreo(correo);

            if (existente != null)
            {
                return Conflict(new
                {
                    isSuccess = false,
                    respuesta = "Este correo ya tiene una cuenta."
                });
            }

            int? idDocente = null;
            string nombreCompleto = request.NombreCompleto.Trim();

            if (request.Rol == "Docente")
            {
                if (!request.IdDocente.HasValue ||
                    request.IdDocente.Value <= 0)
                {
                    return BadRequest(new
                    {
                        isSuccess = false,
                        respuesta = "Selecciona un docente del padrón."
                    });
                }

                var docente = await _docenteData.ObtenerPorCorreo(correo);

                if (docente == null ||
                    docente.IdDocente != request.IdDocente.Value)
                {
                    return BadRequest(new
                    {
                        isSuccess = false,
                        respuesta = "El docente y el correo no coinciden con el padrón."
                    });
                }

                nombreCompleto = docente.NombreCompleto;
                idDocente = docente.IdDocente;

                var cuentaDocente = await _usuarioData.Lista();

                if (cuentaDocente.Any(u => u.IdDocente == idDocente))
                {
                    return Conflict(new
                    {
                        isSuccess = false,
                        respuesta = "Este docente ya tiene una cuenta."
                    });
                }
            }
            else if (request.IdDocente.HasValue)
            {
                return BadRequest(new
                {
                    isSuccess = false,
                    respuesta = "La cuenta de secretaria no debe vincularse a un docente."
                });
            }

            UsuarioSistema nuevoUsuario = new UsuarioSistema
            {
                NombreCompleto = nombreCompleto,
                Correo = correo,
                Rol = request.Rol,
                Activo = true,
                FechaRegistro = DateTime.Now,
                IdDocente = idDocente
            };

            nuevoUsuario.PasswordHash =
                _passwordHasher.HashPassword(
                    nuevoUsuario,
                    request.Password
                );

            try
            {
                int id = await _usuarioData.Crear(nuevoUsuario);

                return Ok(new
                {
                    isSuccess = true,
                    respuesta = "Cuenta creada correctamente.",
                    idUsuario = id
                });
            }
            catch (SqlException ex) when (
                ex.Number == 2601 || ex.Number == 2627)
            {
                return Conflict(new
                {
                    isSuccess = false,
                    respuesta = "El correo ya está registrado."
                });
            }
        }

        // Activar o desactivar cuenta
        [HttpPut("{id}/estado")]
        public async Task<IActionResult> CambiarEstado(
            int id,
            [FromBody] CambiarEstadoRequest request)
        {
            if (id <= 0)
                return BadRequest("ID de usuario no válido.");

            var usuarios = await _usuarioData.Lista();
            var usuario = usuarios.FirstOrDefault(u => u.IdUsuario == id);

            if (usuario == null)
                return NotFound("No se encontró el usuario.");

            if (usuario.Rol == "Secretaria" && !request.Activo)
            {
                return BadRequest(
                    "No puedes desactivar la cuenta de secretaria."
                );
            }

            bool actualizado =
                await _usuarioData.CambiarEstado(id, request.Activo);

            if (!actualizado)
                return NotFound("No se pudo actualizar el usuario.");

            return Ok(new
            {
                isSuccess = true,
                respuesta = "Estado actualizado correctamente."
            });
        }
    }

    public class CrearUsuarioRequest
    {
        public string NombreCompleto { get; set; } = string.Empty;
        public string Correo { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string Rol { get; set; } = string.Empty;
        public int? IdDocente { get; set; }
    }

    public class CambiarEstadoRequest
    {
        public bool Activo { get; set; }
    }
}
