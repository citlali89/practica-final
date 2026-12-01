
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using MiWebAPI.Models;

namespace MiWebAPI.Data
{
    public class MateriaData
    {
        private readonly string _connectionString;

        public MateriaData(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("CadenaSQL")
                ?? throw new InvalidOperationException(
                    "No se encontró la cadena de conexión CadenaSQL."
                );
        }

        // ========================================
        // LISTAR MATERIAS
        // ========================================
        public async Task<List<Materia>> Lista()
        {
            var lista = new List<Materia>();

            using (var connection = new SqlConnection(_connectionString))
            using (var command = new SqlCommand("sp_listaMaterias", connection))
            {
                command.CommandType = CommandType.StoredProcedure;

                await connection.OpenAsync();

                using (var reader = await command.ExecuteReaderAsync())
                {
                    while (await reader.ReadAsync())
                    {
                        lista.Add(new Materia
                        {
                            IdMateria = Convert.ToInt32(reader["IdMateria"]),
                            NombreMateria = reader["NombreMateria"].ToString()!,
                            Area = reader["Area"].ToString()!,
                            Cuatrimestre = Convert.ToInt32(reader["Cuatrimestre"]),
                            HorasSemanales = Convert.ToInt32(reader["HorasSemanales"]),
                            RequiereLaboratorio = Convert.ToBoolean(reader["RequiereLaboratorio"])
                        });
                    }
                }
            }

            return lista;
        }

        // ========================================
        // OBTENER MATERIA POR ID
        // ========================================
        public async Task<Materia?> Obtener(int id)
        {
            using (var connection = new SqlConnection(_connectionString))
            using (var command = new SqlCommand("sp_obtenerMateria", connection))
            {
                command.CommandType = CommandType.StoredProcedure;

                command.Parameters.Add("@IdMateria", SqlDbType.Int).Value = id;

                await connection.OpenAsync();

                using (var reader = await command.ExecuteReaderAsync())
                {
                    if (!await reader.ReadAsync())
                        return null;

                    return new Materia
                    {
                        IdMateria = Convert.ToInt32(reader["IdMateria"]),
                        NombreMateria = reader["NombreMateria"].ToString()!,
                        Area = reader["Area"].ToString()!,
                        Cuatrimestre = Convert.ToInt32(reader["Cuatrimestre"]),
                        HorasSemanales = Convert.ToInt32(reader["HorasSemanales"]),
                        RequiereLaboratorio = Convert.ToBoolean(reader["RequiereLaboratorio"])
                    };
                }
            }
        }

        // ========================================
        // CREAR MATERIA
        // ========================================
        public async Task<int> Crear(Materia materia)
        {
            using (var connection = new SqlConnection(_connectionString))
            using (var command = new SqlCommand("sp_crearMateria", connection))
            {
                command.CommandType = CommandType.StoredProcedure;

                AgregarParametros(command, materia);

                await connection.OpenAsync();

                var resultado = await command.ExecuteScalarAsync();

                return Convert.ToInt32(resultado);
            }
        }

        // ========================================
        // EDITAR MATERIA
        // ========================================
        public async Task<bool> Editar(Materia materia)
        {
            using (var connection = new SqlConnection(_connectionString))
            using (var command = new SqlCommand("sp_editarMateria", connection))
            {
                command.CommandType = CommandType.StoredProcedure;

                command.Parameters.Add("@IdMateria", SqlDbType.Int).Value =
                    materia.IdMateria;

                AgregarParametros(command, materia);

                await connection.OpenAsync();

                var resultado = await command.ExecuteScalarAsync();

                return Convert.ToInt32(resultado) > 0;
            }
        }

        // ========================================
        // ELIMINAR MATERIA
        // ========================================
        public async Task<bool> Eliminar(int id)
        {
            using (var connection = new SqlConnection(_connectionString))
            using (var command = new SqlCommand("sp_eliminarMateria", connection))
            {
                command.CommandType = CommandType.StoredProcedure;

                command.Parameters.Add("@IdMateria", SqlDbType.Int).Value = id;

                await connection.OpenAsync();

                var resultado = await command.ExecuteScalarAsync();

                return Convert.ToInt32(resultado) > 0;
            }
        }

        // ========================================
        // AGREGAR PARÁMETROS
        // ========================================
        private static void AgregarParametros(
            SqlCommand command,
            Materia materia)
        {
            command.Parameters.Add("@NombreMateria", SqlDbType.NVarChar, 100)
                .Value = materia.NombreMateria;

            command.Parameters.Add("@Area", SqlDbType.NVarChar, 100)
                .Value = materia.Area;

            command.Parameters.Add("@Cuatrimestre", SqlDbType.Int)
                .Value = materia.Cuatrimestre;

            command.Parameters.Add("@HorasSemanales", SqlDbType.Int)
                .Value = materia.HorasSemanales;

            command.Parameters.Add("@RequiereLaboratorio", SqlDbType.Bit)
                .Value = materia.RequiereLaboratorio;
        }
    }
}
