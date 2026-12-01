
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using MiWebAPI.Data;
using MiWebAPI.Models;

namespace MiWebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class EmpleadoController : ControllerBase
    {
        private readonly EmpleadoData _empleadoData;

        public EmpleadoController(EmpleadoData empleadoData)
        {
            _empleadoData = empleadoData;
        }

        [HttpGet]
        public async Task<IActionResult> Lista()
        {
            List<Empleado> lista = await _empleadoData.Lista();
            return Ok(lista);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> Obtener(int id)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    numeroError = -1,
                    respuesta = "El ID del empleado no es válido."
                });
            }

            Empleado objeto = await _empleadoData.Obtener(id);

            if (objeto.IdEmpleado == 0)
            {
                return NotFound(new
                {
                    numeroError = 404,
                    respuesta = "No se encontró el empleado."
                });
            }

            return Ok(objeto);
        }

        [HttpPost]
        public async Task<IActionResult> Crear([FromBody] Empleado objeto)
        {
            if (objeto == null)
                return BadRequest(new
                {
                    numeroError = -1,
                    respuesta = "No se recibieron datos del empleado."
                });

            RespuestaOperacion resultado = await _empleadoData.Crear(objeto);

            return resultado.IsSuccess ? Ok(resultado) : BadRequest(resultado);
        }

        [HttpPut]
        public async Task<IActionResult> Editar([FromBody] Empleado objeto)
        {
            if (objeto == null || objeto.IdEmpleado <= 0)
                return BadRequest(new
                {
                    numeroError = -1,
                    respuesta = "Los datos o el ID del empleado no son válidos."
                });

            RespuestaOperacion resultado = await _empleadoData.Editar(objeto);

            return resultado.IsSuccess ? Ok(resultado) : BadRequest(resultado);
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Eliminar(int id)
        {
            if (id <= 0)
                return BadRequest(new
                {
                    numeroError = -1,
                    respuesta = "El ID del empleado no es válido."
                });

            RespuestaOperacion resultado = await _empleadoData.Eliminar(id);

            return resultado.IsSuccess ? Ok(resultado) : BadRequest(resultado);
        }
    }
}
