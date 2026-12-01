
using System.Data;
using System.Data.SqlClient;
using MiWebAPI.Models;

namespace MiWebAPI.Data
{
    public class DocenteData
    {
        private readonly string conexion;

        public DocenteData(IConfiguration configuration)
        {
            conexion = configuration.GetConnectionString("CadenaSQL")!;
        }

        // =============================================
        // 1. LISTAR DOCENTES
        // =============================================
        public async Task<List<Docente>> Lista()
        {
            List<Docente> lista = new List<Docente>();

            using (var con = new SqlConnection(conexion))
            {
                await con.OpenAsync();

                SqlCommand cmd = new SqlCommand("sp_listaDocentes", con);
                cmd.CommandType = CommandType.StoredProcedure;

                using (var reader = await cmd.ExecuteReaderAsync())
                {
                    while (await reader.ReadAsync())
                    {
                        lista.Add(MapearDocente(reader));
                    }
                }
            }

            return lista;
        }

        // =============================================
        // 2. OBTENER DOCENTE POR ID
        // =============================================
        public async Task<Docente?> Obtener(int id)
        {
            using (var con = new SqlConnection(conexion))
            {
                await con.OpenAsync();

                SqlCommand cmd = new SqlCommand("sp_obtenerDocente", con);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.Add("@IdDocente", SqlDbType.Int).Value = id;

                using (var reader = await cmd.ExecuteReaderAsync())
                {
                    if (await reader.ReadAsync())
                    {
                        return MapearDocente(reader);
                    }
                }
            }

            return null;
        }

        // =============================================
        // 3. FILTRAR DOCENTES POR NOMBRE O CORREO
        // =============================================
        public async Task<List<Docente>> Filtrar(string filtro)
        {
            List<Docente> lista = new List<Docente>();

            using (var con = new SqlConnection(conexion))
            {
                await con.OpenAsync();

                SqlCommand cmd = new SqlCommand("sp_filtrarDocentes", con);
                cmd.CommandType = CommandType.StoredProcedure;

                cmd.Parameters.Add("@Filtro", SqlDbType.VarChar, 150)
                    .Value = filtro.Trim();

                using (var reader = await cmd.ExecuteReaderAsync())
                {
                    while (await reader.ReadAsync())
                    {
                        lista.Add(MapearDocente(reader));
                    }
                }
            }

            return lista;
        }

        // =============================================
        // 4. CREAR DOCENTE
        // =============================================
        public async Task<RespuestaOperacion> Crear(Docente objeto)
        {
            RespuestaOperacion respuesta = new RespuestaOperacion();

            using (var con = new SqlConnection(conexion))
            {
                await con.OpenAsync();

                SqlCommand cmd = new SqlCommand("sp_crearDocente", con);
                cmd.CommandType = CommandType.StoredProcedure;

                cmd.Parameters.AddWithValue("@NombreCompleto", objeto.NombreCompleto);
                cmd.Parameters.AddWithValue("@Correo", objeto.Correo);
                cmd.Parameters.AddWithValue("@Tipo", objeto.Tipo);
                cmd.Parameters.AddWithValue("@HorasContratadas",
                    (object?)objeto.HorasContratadas ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Disponibilidad",
                    (object?)objeto.Disponibilidad ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Observaciones",
                    (object?)objeto.Observaciones ?? DBNull.Value);

                using (var reader = await cmd.ExecuteReaderAsync())
                {
                    if (await reader.ReadAsync())
                    {
                        respuesta.NumeroError = Convert.ToInt32(reader["NumeroError"]);
                        respuesta.Respuesta = reader["Respuesta"].ToString()!;
                    }
                }
            }

            return respuesta;
        }

        // =============================================
        // 5. EDITAR DOCENTE
        // =============================================
        public async Task<RespuestaOperacion> Editar(Docente objeto)
        {
            RespuestaOperacion respuesta = new RespuestaOperacion();

            using (var con = new SqlConnection(conexion))
            {
                await con.OpenAsync();

                SqlCommand cmd = new SqlCommand("sp_editarDocente", con);
                cmd.CommandType = CommandType.StoredProcedure;

                cmd.Parameters.AddWithValue("@IdDocente", objeto.IdDocente);
                cmd.Parameters.AddWithValue("@NombreCompleto", objeto.NombreCompleto);
                cmd.Parameters.AddWithValue("@Correo", objeto.Correo);
                cmd.Parameters.AddWithValue("@Tipo", objeto.Tipo);
                cmd.Parameters.AddWithValue("@HorasContratadas",
                    (object?)objeto.HorasContratadas ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Disponibilidad",
                    (object?)objeto.Disponibilidad ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Observaciones",
                    (object?)objeto.Observaciones ?? DBNull.Value);

                using (var reader = await cmd.ExecuteReaderAsync())
                {
                    if (await reader.ReadAsync())
                    {
                        respuesta.NumeroError = Convert.ToInt32(reader["NumeroError"]);
                        respuesta.Respuesta = reader["Respuesta"].ToString()!;
                    }
                }
            }

            return respuesta;
        }

        // =============================================
        // 6. ELIMINAR DOCENTE
        // =============================================
        public async Task<RespuestaOperacion> Eliminar(int id)
        {
            RespuestaOperacion respuesta = new RespuestaOperacion();

            using (var con = new SqlConnection(conexion))
            {
                await con.OpenAsync();

                SqlCommand cmd = new SqlCommand("sp_eliminarDocente", con);
                cmd.CommandType = CommandType.StoredProcedure;

                cmd.Parameters.AddWithValue("@IdDocente", id);

                using (var reader = await cmd.ExecuteReaderAsync())
                {
                    if (await reader.ReadAsync())
                    {
                        respuesta.NumeroError = Convert.ToInt32(reader["NumeroError"]);
                        respuesta.Respuesta = reader["Respuesta"].ToString()!;
                    }
                }
            }

            return respuesta;
        }

        // =============================================
        // 7. BUSCAR DOCENTE POR CORREO
        // =============================================
        public async Task<Docente?> ObtenerPorCorreo(string correo)
        {
            using (var con = new SqlConnection(conexion))
            {
                await con.OpenAsync();

                SqlCommand cmd = new SqlCommand(
                    @"SELECT IdDocente, NombreCompleto, Correo, Tipo,
                             HorasContratadas, Disponibilidad, Observaciones
                      FROM dbo.Docente
                      WHERE Correo = @Correo",
                    con
                );

                cmd.Parameters.Add("@Correo", SqlDbType.VarChar, 150)
                    .Value = correo.Trim();

                using (var reader = await cmd.ExecuteReaderAsync())
                {
                    if (await reader.ReadAsync())
                    {
                        return MapearDocente(reader);
                    }
                }
            }

            return null;
        }

        // =============================================
        // MÉTODO AUXILIAR PARA MAPEAR DOCENTES
        // =============================================
        private Docente MapearDocente(SqlDataReader reader)
        {
            return new Docente
            {
                IdDocente = Convert.ToInt32(reader["IdDocente"]),
                NombreCompleto = reader["NombreCompleto"].ToString(),
                Correo = reader["Correo"].ToString(),
                Tipo = reader["Tipo"].ToString(),
                HorasContratadas = reader["HorasContratadas"] == DBNull.Value
                    ? null : Convert.ToDecimal(reader["HorasContratadas"]),
                Disponibilidad = reader["Disponibilidad"] == DBNull.Value
                    ? null : reader["Disponibilidad"].ToString(),
                Observaciones = reader["Observaciones"] == DBNull.Value
                    ? null : reader["Observaciones"].ToString()
            };
        }
    }
}
