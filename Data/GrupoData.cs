
using MiWebAPI.Models;
using System.Data;
using System.Data.SqlClient;

namespace MiWebAPI.Data
{
    public class GrupoData
    {
        private readonly string conexion;

        public GrupoData(IConfiguration configuration)
        {
            conexion = configuration.GetConnectionString("CadenaSQL")!;
        }

        // =============================================
        // 1. LISTAR GRUPOS
        // =============================================
        public async Task<List<Grupo>> Lista()
        {
            List<Grupo> lista = new List<Grupo>();

            using (var con = new SqlConnection(conexion))
            {
                await con.OpenAsync();

                SqlCommand cmd = new SqlCommand("sp_listaGrupos", con);
                cmd.CommandType = CommandType.StoredProcedure;

                using (var reader = await cmd.ExecuteReaderAsync())
                {
                    while (await reader.ReadAsync())
                    {
                        lista.Add(new Grupo
                        {
                            IdGrupo = Convert.ToInt32(reader["IdGrupo"]),
                            NombreGrupo = reader["NombreGrupo"].ToString()!,
                            Carrera = reader["Carrera"].ToString()!,
                            Cuatrimestre = Convert.ToByte(reader["Cuatrimestre"]),
                            CantidadAlumnos = Convert.ToInt32(reader["CantidadAlumnos"]),
                            HoraInicioPreferida = (TimeSpan)reader["HoraInicioPreferida"],
                            HoraFinPreferida = (TimeSpan)reader["HoraFinPreferida"]
                        });
                    }
                }
            }

            return lista;
        }

        // =============================================
        // 2. OBTENER GRUPO POR ID
        // =============================================
        public async Task<Grupo> Obtener(int id)
        {
            Grupo objeto = new Grupo();

            using (var con = new SqlConnection(conexion))
            {
                await con.OpenAsync();

                SqlCommand cmd = new SqlCommand("sp_obtenerGrupo", con);
                cmd.Parameters.AddWithValue("@IdGrupo", id);
                cmd.CommandType = CommandType.StoredProcedure;

                using (var reader = await cmd.ExecuteReaderAsync())
                {
                    if (await reader.ReadAsync())
                    {
                        objeto = new Grupo
                        {
                            IdGrupo = Convert.ToInt32(reader["IdGrupo"]),
                            NombreGrupo = reader["NombreGrupo"].ToString()!,
                            Carrera = reader["Carrera"].ToString()!,
                            Cuatrimestre = Convert.ToByte(reader["Cuatrimestre"]),
                            CantidadAlumnos = Convert.ToInt32(reader["CantidadAlumnos"]),
                            HoraInicioPreferida = (TimeSpan)reader["HoraInicioPreferida"],
                            HoraFinPreferida = (TimeSpan)reader["HoraFinPreferida"]
                        };
                    }
                }
            }

            return objeto;
        }

        // =============================================
        // 3. CREAR GRUPO
        // =============================================
        public async Task<RespuestaOperacion> Crear(Grupo objeto)
        {
            using (var con = new SqlConnection(conexion))
            {
                SqlCommand cmd = new SqlCommand("sp_crearGrupo", con);

                cmd.Parameters.AddWithValue("@NombreGrupo", objeto.NombreGrupo);
                cmd.Parameters.AddWithValue("@Carrera", objeto.Carrera);
                cmd.Parameters.AddWithValue("@Cuatrimestre", objeto.Cuatrimestre);
                cmd.Parameters.AddWithValue("@CantidadAlumnos", objeto.CantidadAlumnos);
                cmd.Parameters.AddWithValue("@HoraInicioPreferida", objeto.HoraInicioPreferida);
                cmd.Parameters.AddWithValue("@HoraFinPreferida", objeto.HoraFinPreferida);

                SqlParameter numeroError = new SqlParameter("@numeroError", SqlDbType.Int)
                {
                    Direction = ParameterDirection.Output
                };

                SqlParameter respuesta = new SqlParameter("@respuesta", SqlDbType.VarChar, 1000)
                {
                    Direction = ParameterDirection.Output
                };

                cmd.Parameters.Add(numeroError);
                cmd.Parameters.Add(respuesta);
                cmd.CommandType = CommandType.StoredProcedure;

                try
                {
                    await con.OpenAsync();
                    await cmd.ExecuteNonQueryAsync();

                    return new RespuestaOperacion
                    {
                        NumeroError = Convert.ToInt32(numeroError.Value),
                        Respuesta = respuesta.Value?.ToString() ?? string.Empty
                    };
                }
                catch (Exception ex)
                {
                    return new RespuestaOperacion
                    {
                        NumeroError = -1,
                        Respuesta = ex.Message
                    };
                }
            }
        }

        // =============================================
        // 4. EDITAR GRUPO
        // =============================================
        public async Task<RespuestaOperacion> Editar(Grupo objeto)
        {
            using (var con = new SqlConnection(conexion))
            {
                SqlCommand cmd = new SqlCommand("sp_editarGrupo", con);

                cmd.Parameters.AddWithValue("@IdGrupo", objeto.IdGrupo);
                cmd.Parameters.AddWithValue("@NombreGrupo", objeto.NombreGrupo);
                cmd.Parameters.AddWithValue("@Carrera", objeto.Carrera);
                cmd.Parameters.AddWithValue("@Cuatrimestre", objeto.Cuatrimestre);
                cmd.Parameters.AddWithValue("@CantidadAlumnos", objeto.CantidadAlumnos);
                cmd.Parameters.AddWithValue("@HoraInicioPreferida", objeto.HoraInicioPreferida);
                cmd.Parameters.AddWithValue("@HoraFinPreferida", objeto.HoraFinPreferida);

                SqlParameter numeroError = new SqlParameter("@numeroError", SqlDbType.Int)
                {
                    Direction = ParameterDirection.Output
                };

                SqlParameter respuesta = new SqlParameter("@respuesta", SqlDbType.VarChar, 1000)
                {
                    Direction = ParameterDirection.Output
                };

                cmd.Parameters.Add(numeroError);
                cmd.Parameters.Add(respuesta);
                cmd.CommandType = CommandType.StoredProcedure;

                try
                {
                    await con.OpenAsync();
                    await cmd.ExecuteNonQueryAsync();

                    return new RespuestaOperacion
                    {
                        NumeroError = Convert.ToInt32(numeroError.Value),
                        Respuesta = respuesta.Value?.ToString() ?? string.Empty
                    };
                }
                catch (Exception ex)
                {
                    return new RespuestaOperacion
                    {
                        NumeroError = -1,
                        Respuesta = ex.Message
                    };
                }
            }
        }

        // =============================================
        // 5. ELIMINAR GRUPO
        // =============================================
        public async Task<RespuestaOperacion> Eliminar(int id)
        {
            using (var con = new SqlConnection(conexion))
            {
                SqlCommand cmd = new SqlCommand("sp_eliminarGrupo", con);

                cmd.Parameters.AddWithValue("@IdGrupo", id);

                SqlParameter numeroError = new SqlParameter("@numeroError", SqlDbType.Int)
                {
                    Direction = ParameterDirection.Output
                };

                SqlParameter respuesta = new SqlParameter("@respuesta", SqlDbType.VarChar, 1000)
                {
                    Direction = ParameterDirection.Output
                };

                cmd.Parameters.Add(numeroError);
                cmd.Parameters.Add(respuesta);
                cmd.CommandType = CommandType.StoredProcedure;

                try
                {
                    await con.OpenAsync();
                    await cmd.ExecuteNonQueryAsync();

                    return new RespuestaOperacion
                    {
                        NumeroError = Convert.ToInt32(numeroError.Value),
                        Respuesta = respuesta.Value?.ToString() ?? string.Empty
                    };
                }
                catch (Exception ex)
                {
                    return new RespuestaOperacion
                    {
                        NumeroError = -1,
                        Respuesta = ex.Message
                    };
                }
            }
        }
    }
}
