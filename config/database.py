"""
RentEase Database Configuration & Connection Pool
Target: MySQL Server & MySQL Workbench via mysql-connector-python
Handles connection pooling, environment configuration, and parameterized queries.
"""

import os
import mysql.connector
from mysql.connector import pooling
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = int(os.getenv("DB_PORT", "3306"))
DB_USER = os.getenv("DB_USER", "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
DB_NAME = os.getenv("DB_NAME", "real_estate_rental_db")
POOL_NAME = "rentease_mysql_pool"
POOL_SIZE = int(os.getenv("DB_POOL_SIZE", "5"))

_connection_pool = None

def get_db_pool():
    """Initializes or returns the MySQL connection pool."""
    global _connection_pool
    if _connection_pool is None:
        try:
            _connection_pool = mysql.connector.pooling.MySQLConnectionPool(
                pool_name=POOL_NAME,
                pool_size=POOL_SIZE,
                pool_reset_session=True,
                host=DB_HOST,
                port=DB_PORT,
                user=DB_USER,
                password=DB_PASSWORD,
                database=DB_NAME,
                autocommit=True
            )
        except mysql.connector.Error as err:
            # Re-raise so callers can catch and handle offline status gracefully
            raise ConnectionError(f"MySQL Connection Pool initialization failed: {err}")
    return _connection_pool

def get_db_connection():
    """Retrieves a single active connection from the pool."""
    pool = get_db_pool()
    return pool.get_connection()

def test_db_connection():
    """
    Tests live connection to the MySQL server and returns dict with status and details.
    """
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT DATABASE() as db_name, VERSION() as mysql_version, NOW() as server_time;")
        info = cursor.fetchone()
        cursor.close()
        conn.close()
        return {
            "status": "connected",
            "host": DB_HOST,
            "port": DB_PORT,
            "database": info.get("db_name", DB_NAME),
            "version": info.get("mysql_version", "MySQL 8.0+"),
            "server_time": str(info.get("server_time")),
            "error": None
        }
    except Exception as err:
        return {
            "status": "disconnected",
            "host": DB_HOST,
            "port": DB_PORT,
            "database": DB_NAME,
            "version": None,
            "server_time": None,
            "error": str(err)
        }

def execute_query(query, params=None, fetch_all=True, fetch_one=False, commit=False):
    """
    Executes a parameterized SQL query safely to prevent SQL injection.
    """
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(query, params or ())
        
        if commit:
            conn.commit()

        if fetch_one:
            result = cursor.fetchone()
            last_id = cursor.lastrowid
            return result, last_id

        if fetch_all:
            result = cursor.fetchall()
            last_id = cursor.lastrowid
            return result, last_id

        rowcount = cursor.rowcount
        last_id = cursor.lastrowid
        return rowcount, last_id

    except mysql.connector.Error as err:
        if conn and commit:
            conn.rollback()
        raise err
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
