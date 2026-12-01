
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using MiWebAPI.Models;

namespace MiWebAPI.Data
{
    public class AulaData
    {
        private readonly string _connectionString;

        public AulaData(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("CadenaSQL")
                ?? throw new InvalidOperationException(
                    "No se encontró la cadena de conexión CadenaSQL."
                );
        }

        // ========================================
        // 1. LISTAR AULAS
        // ========================================
        public async Task<List<Aula>> Lista()
        {
            var lista = new List<Aula>();

            using (var connection = new SqlConnection(_connectionString))
            using (var command = new SqlCommand("sp_listaAulas", connection))
            {
                command.CommandType = CommandType.StoredProcedure;

                await connection.OpenAsync();

                using (var reader = await command.ExecuteReaderAsync())
                {
                    while (await reader.ReadAsync())
                    {
                        lista.Add(new Aula
                        {
                            IdAula = Convert.ToInt32(reader["IdAula"]),
                            NombreAula = reader["NombreAula"].ToString()!,
                            TipoAula = reader["TipoAula"].ToString()!,
                            Capacidad = Convert.ToInt32(reader["Capacidad"]),
                            Ubicacion = reader["Ubicacion"] == DBNull.Value
                                ? null
                                : reader["Ubicacion"].ToString(),
                            Disponible = Convert.ToBoolean(reader["Disponible"])
                        });
                    }
                }
            }

            return lista;
        }

        // ========================================
        // 2. OBTENER AULA POR ID
        // ========================================
        public async Task<Aula?> Obtener(int id)
        {
            using (var connection = new SqlConnection(_connectionString))
            using (var command = new SqlCommand("sp_obtenerAula", connection))
            {
                command.CommandType = CommandType.StoredProcedure;

                command.Parameters.Add("@IdAula", SqlDbType.Int).Value = id;

                await connection.OpenAsync();

                using (var reader = await command.ExecuteReaderAsync())
                {
                    if (!await reader.ReadAsync())
                        return null;

                    return new Aula
                    {
                        IdAula = Convert.ToInt32(reader["IdAula"]),
                        NombreAula = reader["NombreAula"].ToString()!,
                        TipoAula = reader["TipoAula"].ToString()!,
                        Capacidad = Convert.ToInt32(reader["Capacidad"]),
                        Ubicacion = reader["Ubicacion"] == DBNull.Value
                            ? null
                            : reader["Ubicacion"].ToString(),
                        Disponible = Convert.ToBoolean(reader["Disponible"])
                    };
                }
            }
        }

        // ========================================
        // 3. CREAR AULA
        // ========================================
        public async Task<int> Crear(Aula aula)
        {
            using (var connection = new SqlConnection(_connectionString))
            using (var command = new SqlCommand("sp_crearAula", connection))
            {
                command.CommandType = CommandType.StoredProcedure;

                AgregarParametros(command, aula);

                await connection.OpenAsync();

                var resultado = await command.ExecuteScalarAsync();

                return Convert.ToInt32(resultado);
            }
        }

        // ========================================
        // 4. EDITAR AULA
        // ========================================
        public async Task<bool> Editar(Aula aula)
        {
            using (var connection = new SqlConnection(_connectionString))
            using (var command = new SqlCommand("sp_editarAula", connection))
            {
                command.CommandType = CommandType.StoredProcedure;

                command.Parameters.Add("@IdAula", SqlDbType.Int).Value =
                    aula.IdAula;

                AgregarParametros(command, aula);

                await connection.OpenAsync();

                var resultado = await command.ExecuteScalarAsync();

                return resultado != null &&
                       resultado != DBNull.Value &&
                       Convert.ToInt32(resultado) > 0;
            }
        }

        // ========================================
        // 5. ELIMINAR AULA
        // ========================================
        public async Task<bool> Eliminar(int id)
        {
            using (var connection = new SqlConnection(_connectionString))
            using (var command = new SqlCommand("sp_eliminarAula", connection))
            {
                command.CommandType = CommandType.StoredProcedure;

                command.Parameters.Add("@IdAula", SqlDbType.Int).Value = id;

                await connection.OpenAsync();

                var resultado = await command.ExecuteScalarAsync();

                return resultado != null &&
                       resultado != DBNull.Value &&
                       Convert.ToInt32(resultado) > 0;
            }
        }

        // ========================================
        // AGREGAR PARÁMETROS
        // ========================================
        private static void AgregarParametros(
            SqlCommand command,
            Aula aula)
        {
            command.Parameters.Add("@NombreAula", SqlDbType.NVarChar, 50)
                .Value = aula.NombreAula;

            command.Parameters.Add("@TipoAula", SqlDbType.NVarChar, 30)
                .Value = aula.TipoAula;

            command.Parameters.Add("@Capacidad", SqlDbType.Int)
                .Value = aula.Capacidad;

            command.Parameters.Add("@Ubicacion", SqlDbType.NVarChar, 100)
                .Value = (object?)aula.Ubicacion ?? DBNull.Value;

            command.Parameters.Add("@Disponible", SqlDbType.Bit)
                .Value = aula.Disponible;
        }
    }
}
