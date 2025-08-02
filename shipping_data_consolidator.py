#!/usr/bin/env python3
"""
Shipping Data Consolidator
==========================

This script consolidates shipping data from multiple spreadsheets with different schemas
into a unified database format for analysis and metrics extraction.

Features:
- Reads multiple file formats (Excel, CSV, JSON)
- Handles different schemas and data formats
- Normalizes and validates data
- Uploads to database for analysis
- Comprehensive error handling and logging
- Data quality checks and reporting
"""

import pandas as pd
import numpy as np
import sqlite3
import json
import logging
import os
import re
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional, Tuple
from pathlib import Path
import warnings
warnings.filterwarnings('ignore')

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('shipping_consolidation.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

class ShippingDataConsolidator:
    """
    Main class for consolidating shipping data from multiple sources.
    """
    
    def __init__(self, database_path: str = "shipping_metrics.db"):
        """
        Initialize the consolidator with database connection.
        
        Args:
            database_path: Path to SQLite database file
        """
        self.database_path = database_path
        self.conn = None
        self.cursor = None
        self.consolidated_data = []
        self.schema_mappings = {}
        self.data_quality_report = {
            'total_records': 0,
            'valid_records': 0,
            'invalid_records': 0,
            'missing_fields': {},
            'data_type_errors': {},
            'duplicate_records': 0
        }
        
        # Define the target schema for consolidated data
        self.target_schema = {
            'shipment_id': 'TEXT PRIMARY KEY',
            'origin_location': 'TEXT',
            'destination_location': 'TEXT',
            'origin_zip': 'TEXT',
            'destination_zip': 'TEXT',
            'shipment_date': 'DATE',
            'delivery_date': 'DATE',
            'carrier': 'TEXT',
            'service_type': 'TEXT',
            'package_count': 'INTEGER',
            'total_weight': 'REAL',
            'weight_unit': 'TEXT',
            'shipping_cost': 'REAL',
            'tracking_number': 'TEXT',
            'shipment_status': 'TEXT',
            'customer_id': 'TEXT',
            'customer_name': 'TEXT',
            'product_category': 'TEXT',
            'priority_level': 'TEXT',
            'source_file': 'TEXT',
            'processed_date': 'DATETIME'
        }
        
        self.initialize_database()
    
    def initialize_database(self):
        """Initialize the SQLite database with the target schema."""
        try:
            self.conn = sqlite3.connect(self.database_path)
            self.cursor = self.conn.cursor()
            
            # Create the main consolidated table
            columns = [f"{col} {dtype}" for col, dtype in self.target_schema.items()]
            create_table_sql = f"""
            CREATE TABLE IF NOT EXISTS consolidated_shipping_data (
                {', '.join(columns)}
            )
            """
            self.cursor.execute(create_table_sql)
            
            # Create indexes for better query performance
            indexes = [
                "CREATE INDEX IF NOT EXISTS idx_shipment_date ON consolidated_shipping_data(shipment_date)",
                "CREATE INDEX IF NOT EXISTS idx_origin_location ON consolidated_shipping_data(origin_location)",
                "CREATE INDEX IF NOT EXISTS idx_destination_location ON consolidated_shipping_data(destination_location)",
                "CREATE INDEX IF NOT EXISTS idx_carrier ON consolidated_shipping_data(carrier)",
                "CREATE INDEX IF NOT EXISTS idx_status ON consolidated_shipping_data(shipment_status)",
                "CREATE INDEX IF NOT EXISTS idx_customer_id ON consolidated_shipping_data(customer_id)"
            ]
            
            for index_sql in indexes:
                self.cursor.execute(index_sql)
            
            self.conn.commit()
            logger.info(f"Database initialized: {self.database_path}")
            
        except Exception as e:
            logger.error(f"Failed to initialize database: {e}")
            raise
    
    def detect_file_format(self, file_path: str) -> str:
        """
        Detect the format of a file based on its extension.
        
        Args:
            file_path: Path to the file
            
        Returns:
            File format (excel, csv, json)
        """
        file_ext = Path(file_path).suffix.lower()
        
        if file_ext in ['.xlsx', '.xls']:
            return 'excel'
        elif file_ext == '.csv':
            return 'csv'
        elif file_ext == '.json':
            return 'json'
        else:
            raise ValueError(f"Unsupported file format: {file_ext}")
    
    def read_excel_file(self, file_path: str) -> pd.DataFrame:
        """
        Read data from Excel file with multiple sheet handling.
        
        Args:
            file_path: Path to Excel file
            
        Returns:
            DataFrame with consolidated data from all sheets
        """
        try:
            # Read all sheets
            excel_file = pd.ExcelFile(file_path)
            all_sheets = []
            
            for sheet_name in excel_file.sheet_names:
                logger.info(f"Reading sheet: {sheet_name}")
                df = pd.read_excel(file_path, sheet_name=sheet_name)
                df['source_sheet'] = sheet_name
                all_sheets.append(df)
            
            # Combine all sheets
            if all_sheets:
                combined_df = pd.concat(all_sheets, ignore_index=True)
                logger.info(f"Combined {len(all_sheets)} sheets from {file_path}")
                return combined_df
            else:
                logger.warning(f"No sheets found in {file_path}")
                return pd.DataFrame()
                
        except Exception as e:
            logger.error(f"Error reading Excel file {file_path}: {e}")
            return pd.DataFrame()
    
    def read_csv_file(self, file_path: str) -> pd.DataFrame:
        """
        Read data from CSV file with encoding detection.
        
        Args:
            file_path: Path to CSV file
            
        Returns:
            DataFrame with CSV data
        """
        try:
            # Try different encodings
            encodings = ['utf-8', 'latin-1', 'cp1252', 'iso-8859-1']
            
            for encoding in encodings:
                try:
                    df = pd.read_csv(file_path, encoding=encoding)
                    logger.info(f"Successfully read CSV with {encoding} encoding")
                    return df
                except UnicodeDecodeError:
                    continue
            
            logger.error(f"Could not read CSV file {file_path} with any encoding")
            return pd.DataFrame()
            
        except Exception as e:
            logger.error(f"Error reading CSV file {file_path}: {e}")
            return pd.DataFrame()
    
    def read_json_file(self, file_path: str) -> pd.DataFrame:
        """
        Read data from JSON file.
        
        Args:
            file_path: Path to JSON file
            
        Returns:
            DataFrame with JSON data
        """
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            # Handle different JSON structures
            if isinstance(data, list):
                df = pd.DataFrame(data)
            elif isinstance(data, dict):
                # If it's a dict with nested data
                if 'data' in data:
                    df = pd.DataFrame(data['data'])
                else:
                    df = pd.DataFrame([data])
            else:
                logger.error(f"Unexpected JSON structure in {file_path}")
                return pd.DataFrame()
            
            logger.info(f"Successfully read JSON file: {file_path}")
            return df
            
        except Exception as e:
            logger.error(f"Error reading JSON file {file_path}: {e}")
            return pd.DataFrame()
    
    def read_file(self, file_path: str) -> pd.DataFrame:
        """
        Read data from file based on its format.
        
        Args:
            file_path: Path to the file
            
        Returns:
            DataFrame with file data
        """
        file_format = self.detect_file_format(file_path)
        
        if file_format == 'excel':
            return self.read_excel_file(file_path)
        elif file_format == 'csv':
            return self.read_csv_file(file_path)
        elif file_format == 'json':
            return self.read_json_file(file_path)
        else:
            raise ValueError(f"Unsupported file format: {file_format}")
    
    def analyze_schema(self, df: pd.DataFrame, file_path: str) -> Dict[str, Any]:
        """
        Analyze the schema of a DataFrame to understand its structure.
        
        Args:
            df: DataFrame to analyze
            file_path: Source file path for reference
            
        Returns:
            Dictionary with schema analysis
        """
        schema_info = {
            'file_path': file_path,
            'total_rows': len(df),
            'total_columns': len(df.columns),
            'columns': list(df.columns),
            'data_types': df.dtypes.to_dict(),
            'missing_values': df.isnull().sum().to_dict(),
            'sample_values': {}
        }
        
        # Get sample values for each column
        for col in df.columns:
            non_null_values = df[col].dropna()
            if len(non_null_values) > 0:
                sample_values = non_null_values.head(3).tolist()
                schema_info['sample_values'][col] = sample_values
        
        logger.info(f"Schema analysis for {file_path}: {len(df)} rows, {len(df.columns)} columns")
        return schema_info
    
    def create_schema_mapping(self, source_schema: Dict[str, Any]) -> Dict[str, str]:
        """
        Create a mapping from source schema to target schema.
        
        Args:
            source_schema: Analysis of source schema
            
        Returns:
            Mapping dictionary from source columns to target columns
        """
        source_columns = source_schema['columns']
        mapping = {}
        
        # Define common patterns for column mapping
        column_patterns = {
            'shipment_id': r'shipment|id|tracking|reference',
            'origin_location': r'origin|from|source|pickup',
            'destination_location': r'destination|to|delivery|dropoff',
            'origin_zip': r'origin.*zip|from.*zip|source.*zip',
            'destination_zip': r'dest.*zip|to.*zip|delivery.*zip',
            'shipment_date': r'ship.*date|pickup.*date|order.*date',
            'delivery_date': r'delivery.*date|arrival.*date|received.*date',
            'carrier': r'carrier|shipper|courier|service.*provider',
            'service_type': r'service.*type|shipping.*method|delivery.*type',
            'package_count': r'package.*count|quantity|qty|number.*of.*items',
            'total_weight': r'total.*weight|weight|mass',
            'weight_unit': r'weight.*unit|unit|measurement',
            'shipping_cost': r'shipping.*cost|cost|price|amount',
            'tracking_number': r'tracking.*number|tracking|track.*num',
            'shipment_status': r'status|state|condition',
            'customer_id': r'customer.*id|client.*id|account.*id',
            'customer_name': r'customer.*name|client.*name|recipient',
            'product_category': r'product.*category|category|type.*of.*goods',
            'priority_level': r'priority|urgency|importance'
        }
        
        for target_col, pattern in column_patterns.items():
            for source_col in source_columns:
                if re.search(pattern, source_col.lower()):
                    mapping[source_col] = target_col
                    break
        
        # Handle special cases and manual mappings
        special_mappings = {
            'date': 'shipment_date',
            'shipped_date': 'shipment_date',
            'order_date': 'shipment_date',
            'delivered_date': 'delivery_date',
            'arrival_date': 'delivery_date',
            'weight_lbs': 'total_weight',
            'weight_kg': 'total_weight',
            'cost': 'shipping_cost',
            'price': 'shipping_cost',
            'tracking': 'tracking_number',
            'status': 'shipment_status',
            'customer': 'customer_name',
            'recipient': 'customer_name'
        }
        
        for source_col in source_columns:
            if source_col.lower() in special_mappings and source_col not in mapping:
                mapping[source_col] = special_mappings[source_col.lower()]
        
        logger.info(f"Created mapping for {len(mapping)} columns")
        return mapping
    
    def normalize_data(self, df: pd.DataFrame, mapping: Dict[str, str], file_path: str) -> pd.DataFrame:
        """
        Normalize data according to the target schema.
        
        Args:
            df: Source DataFrame
            mapping: Column mapping dictionary
            file_path: Source file path
            
        Returns:
            Normalized DataFrame
        """
        normalized_df = pd.DataFrame()
        
        # Apply column mapping
        for source_col, target_col in mapping.items():
            if source_col in df.columns:
                normalized_df[target_col] = df[source_col]
        
        # Add source file information
        normalized_df['source_file'] = file_path
        normalized_df['processed_date'] = datetime.now()
        
        # Data type conversions and cleaning
        if 'shipment_date' in normalized_df.columns:
            normalized_df['shipment_date'] = pd.to_datetime(normalized_df['shipment_date'], errors='coerce')
        
        if 'delivery_date' in normalized_df.columns:
            normalized_df['delivery_date'] = pd.to_datetime(normalized_df['delivery_date'], errors='coerce')
        
        if 'package_count' in normalized_df.columns:
            normalized_df['package_count'] = pd.to_numeric(normalized_df['package_count'], errors='coerce').fillna(1)
        
        if 'total_weight' in normalized_df.columns:
            normalized_df['total_weight'] = pd.to_numeric(normalized_df['total_weight'], errors='coerce')
        
        if 'shipping_cost' in normalized_df.columns:
            normalized_df['shipping_cost'] = pd.to_numeric(normalized_df['shipping_cost'], errors='coerce')
        
        # Generate shipment_id if missing
        if 'shipment_id' not in normalized_df.columns or normalized_df['shipment_id'].isnull().all():
            normalized_df['shipment_id'] = [f"SHIP_{file_path}_{i}" for i in range(len(normalized_df))]
        
        # Standardize text fields
        text_columns = ['origin_location', 'destination_location', 'carrier', 'service_type', 
                       'shipment_status', 'customer_name', 'product_category', 'priority_level']
        
        for col in text_columns:
            if col in normalized_df.columns:
                normalized_df[col] = normalized_df[col].astype(str).str.strip().str.title()
        
        # Standardize weight units
        if 'weight_unit' in normalized_df.columns:
            normalized_df['weight_unit'] = normalized_df['weight_unit'].str.lower()
            normalized_df['weight_unit'] = normalized_df['weight_unit'].replace({
                'lbs': 'lb', 'pounds': 'lb', 'pound': 'lb',
                'kgs': 'kg', 'kilograms': 'kg', 'kilogram': 'kg',
                'grams': 'g', 'gram': 'g'
            })
        
        logger.info(f"Normalized {len(normalized_df)} records from {file_path}")
        return normalized_df
    
    def validate_data(self, df: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        """
        Validate and clean the normalized data.
        
        Args:
            df: DataFrame to validate
            
        Returns:
            Tuple of (cleaned DataFrame, validation report)
        """
        validation_report = {
            'total_records': len(df),
            'valid_records': 0,
            'invalid_records': 0,
            'missing_fields': {},
            'data_type_errors': {},
            'duplicate_records': 0
        }
        
        # Check for required fields
        required_fields = ['shipment_id', 'origin_location', 'destination_location']
        for field in required_fields:
            if field in df.columns:
                missing_count = df[field].isnull().sum()
                validation_report['missing_fields'][field] = missing_count
        
        # Check for duplicates
        if 'shipment_id' in df.columns:
            duplicates = df['shipment_id'].duplicated().sum()
            validation_report['duplicate_records'] = duplicates
            df = df.drop_duplicates(subset=['shipment_id'])
        
        # Validate date ranges
        if 'shipment_date' in df.columns:
            invalid_dates = df['shipment_date'].isnull().sum()
            validation_report['data_type_errors']['shipment_date'] = invalid_dates
        
        if 'delivery_date' in df.columns:
            invalid_dates = df['delivery_date'].isnull().sum()
            validation_report['data_type_errors']['delivery_date'] = invalid_dates
        
        # Validate numeric fields
        numeric_fields = ['package_count', 'total_weight', 'shipping_cost']
        for field in numeric_fields:
            if field in df.columns:
                invalid_nums = df[field].isnull().sum()
                validation_report['data_type_errors'][field] = invalid_nums
        
        # Remove records with critical missing data
        critical_fields = ['shipment_id', 'origin_location', 'destination_location']
        for field in critical_fields:
            if field in df.columns:
                df = df.dropna(subset=[field])
        
        validation_report['valid_records'] = len(df)
        validation_report['invalid_records'] = validation_report['total_records'] - validation_report['valid_records']
        
        logger.info(f"Validation complete: {validation_report['valid_records']} valid records, "
                   f"{validation_report['invalid_records']} invalid records")
        
        return df, validation_report
    
    def upload_to_database(self, df: pd.DataFrame) -> bool:
        """
        Upload the consolidated data to the database.
        
        Args:
            df: DataFrame to upload
            
        Returns:
            True if successful, False otherwise
        """
        try:
            # Ensure all target columns exist
            for col in self.target_schema.keys():
                if col not in df.columns:
                    df[col] = None
            
            # Select only target columns in correct order
            df_to_upload = df[list(self.target_schema.keys())]
            
            # Upload to database
            df_to_upload.to_sql('consolidated_shipping_data', self.conn, 
                               if_exists='append', index=False)
            
            self.conn.commit()
            logger.info(f"Successfully uploaded {len(df_to_upload)} records to database")
            return True
            
        except Exception as e:
            logger.error(f"Failed to upload data to database: {e}")
            self.conn.rollback()
            return False
    
    def process_file(self, file_path: str) -> bool:
        """
        Process a single file through the entire pipeline.
        
        Args:
            file_path: Path to the file to process
            
        Returns:
            True if successful, False otherwise
        """
        try:
            logger.info(f"Processing file: {file_path}")
            
            # Read file
            df = self.read_file(file_path)
            if df.empty:
                logger.warning(f"No data found in {file_path}")
                return False
            
            # Analyze schema
            schema_analysis = self.analyze_schema(df, file_path)
            
            # Create mapping
            mapping = self.create_schema_mapping(schema_analysis)
            
            # Normalize data
            normalized_df = self.normalize_data(df, mapping, file_path)
            
            # Validate data
            cleaned_df, validation_report = self.validate_data(normalized_df)
            
            # Update data quality report
            for key, value in validation_report.items():
                if key in self.data_quality_report:
                    if isinstance(value, dict):
                        self.data_quality_report[key].update(value)
                    else:
                        self.data_quality_report[key] += value
            
            # Upload to database
            if not cleaned_df.empty:
                success = self.upload_to_database(cleaned_df)
                if success:
                    logger.info(f"Successfully processed {file_path}")
                    return True
                else:
                    logger.error(f"Failed to upload data from {file_path}")
                    return False
            else:
                logger.warning(f"No valid data to upload from {file_path}")
                return False
                
        except Exception as e:
            logger.error(f"Error processing file {file_path}: {e}")
            return False
    
    def process_directory(self, directory_path: str, file_pattern: str = "*") -> Dict[str, Any]:
        """
        Process all files in a directory.
        
        Args:
            directory_path: Path to directory containing files
            file_pattern: Pattern to match files (e.g., "*.xlsx")
            
        Returns:
            Processing summary
        """
        directory = Path(directory_path)
        if not directory.exists():
            logger.error(f"Directory not found: {directory_path}")
            return {}
        
        # Find all files matching the pattern
        files = list(directory.glob(file_pattern))
        supported_extensions = ['.xlsx', '.xls', '.csv', '.json']
        files = [f for f in files if f.suffix.lower() in supported_extensions]
        
        logger.info(f"Found {len(files)} files to process in {directory_path}")
        
        processing_summary = {
            'total_files': len(files),
            'processed_files': 0,
            'failed_files': 0,
            'total_records': 0,
            'processed_records': 0
        }
        
        for file_path in files:
            try:
                success = self.process_file(str(file_path))
                if success:
                    processing_summary['processed_files'] += 1
                else:
                    processing_summary['failed_files'] += 1
            except Exception as e:
                logger.error(f"Failed to process {file_path}: {e}")
                processing_summary['failed_files'] += 1
        
        # Get final database statistics
        try:
            self.cursor.execute("SELECT COUNT(*) FROM consolidated_shipping_data")
            processing_summary['total_records'] = self.cursor.fetchone()[0]
        except Exception as e:
            logger.error(f"Error getting database statistics: {e}")
        
        logger.info(f"Processing complete: {processing_summary['processed_files']} files processed, "
                   f"{processing_summary['failed_files']} files failed")
        
        return processing_summary
    
    def generate_analysis_queries(self) -> List[str]:
        """
        Generate useful SQL queries for data analysis.
        
        Returns:
            List of SQL queries for analysis
        """
        queries = [
            # Basic statistics
            """
            SELECT 
                COUNT(*) as total_shipments,
                COUNT(DISTINCT origin_location) as unique_origins,
                COUNT(DISTINCT destination_location) as unique_destinations,
                COUNT(DISTINCT carrier) as unique_carriers,
                AVG(shipping_cost) as avg_shipping_cost,
                SUM(total_weight) as total_weight_shipped
            FROM consolidated_shipping_data
            """,
            
            # Shipments by carrier
            """
            SELECT 
                carrier,
                COUNT(*) as shipment_count,
                AVG(shipping_cost) as avg_cost,
                AVG(total_weight) as avg_weight
            FROM consolidated_shipping_data
            GROUP BY carrier
            ORDER BY shipment_count DESC
            """,
            
            # Shipments by status
            """
            SELECT 
                shipment_status,
                COUNT(*) as count,
                AVG(shipping_cost) as avg_cost
            FROM consolidated_shipping_data
            GROUP BY shipment_status
            ORDER BY count DESC
            """,
            
            # Monthly trends
            """
            SELECT 
                strftime('%Y-%m', shipment_date) as month,
                COUNT(*) as shipment_count,
                AVG(shipping_cost) as avg_cost,
                SUM(total_weight) as total_weight
            FROM consolidated_shipping_data
            WHERE shipment_date IS NOT NULL
            GROUP BY month
            ORDER BY month
            """,
            
            # Top origin locations
            """
            SELECT 
                origin_location,
                COUNT(*) as shipment_count,
                AVG(shipping_cost) as avg_cost
            FROM consolidated_shipping_data
            GROUP BY origin_location
            ORDER BY shipment_count DESC
            LIMIT 10
            """,
            
            # Top destination locations
            """
            SELECT 
                destination_location,
                COUNT(*) as shipment_count,
                AVG(shipping_cost) as avg_cost
            FROM consolidated_shipping_data
            GROUP BY destination_location
            ORDER BY shipment_count DESC
            LIMIT 10
            """
        ]
        
        return queries
    
    def export_analysis_results(self, output_file: str = "shipping_analysis_results.csv"):
        """
        Export analysis results to CSV file.
        
        Args:
            output_file: Path to output CSV file
        """
        try:
            queries = self.generate_analysis_queries()
            results = {}
            
            for i, query in enumerate(queries):
                try:
                    df = pd.read_sql_query(query, self.conn)
                    results[f'analysis_{i+1}'] = df
                except Exception as e:
                    logger.error(f"Error executing query {i+1}: {e}")
            
            # Combine all results
            with pd.ExcelWriter(output_file.replace('.csv', '.xlsx')) as writer:
                for name, df in results.items():
                    df.to_excel(writer, sheet_name=name, index=False)
            
            logger.info(f"Analysis results exported to {output_file}")
            
        except Exception as e:
            logger.error(f"Error exporting analysis results: {e}")
    
    def generate_data_quality_report(self) -> Dict[str, Any]:
        """
        Generate a comprehensive data quality report.
        
        Returns:
            Data quality report dictionary
        """
        try:
            # Get database statistics
            self.cursor.execute("SELECT COUNT(*) FROM consolidated_shipping_data")
            total_records = self.cursor.fetchone()[0]
            
            # Check for missing values in key fields
            missing_analysis = {}
            key_fields = ['origin_location', 'destination_location', 'carrier', 'shipping_cost']
            
            for field in key_fields:
                self.cursor.execute(f"SELECT COUNT(*) FROM consolidated_shipping_data WHERE {field} IS NULL")
                missing_count = self.cursor.fetchone()[0]
                missing_analysis[field] = {
                    'missing_count': missing_count,
                    'missing_percentage': (missing_count / total_records * 100) if total_records > 0 else 0
                }
            
            # Get unique values for categorical fields
            categorical_analysis = {}
            categorical_fields = ['carrier', 'service_type', 'shipment_status', 'priority_level']
            
            for field in categorical_fields:
                self.cursor.execute(f"SELECT {field}, COUNT(*) FROM consolidated_shipping_data GROUP BY {field} ORDER BY COUNT(*) DESC")
                values = self.cursor.fetchall()
                categorical_analysis[field] = values
            
            report = {
                'total_records': total_records,
                'missing_analysis': missing_analysis,
                'categorical_analysis': categorical_analysis,
                'data_quality_metrics': self.data_quality_report
            }
            
            return report
            
        except Exception as e:
            logger.error(f"Error generating data quality report: {e}")
            return {}
    
    def close(self):
        """Close database connection."""
        if self.conn:
            self.conn.close()
            logger.info("Database connection closed")


def main():
    """
    Main function to run the shipping data consolidation process.
    """
    # Configuration
    data_directory = "shipping_data"  # Directory containing the spreadsheets
    database_path = "shipping_metrics.db"
    
    # Initialize consolidator
    consolidator = ShippingDataConsolidator(database_path)
    
    try:
        # Process all files in the directory
        logger.info("Starting shipping data consolidation process...")
        
        # Process Excel files
        summary = consolidator.process_directory(data_directory, "*.xlsx")
        summary.update(consolidator.process_directory(data_directory, "*.xls"))
        
        # Process CSV files
        csv_summary = consolidator.process_directory(data_directory, "*.csv")
        summary['total_files'] += csv_summary.get('total_files', 0)
        summary['processed_files'] += csv_summary.get('processed_files', 0)
        summary['failed_files'] += csv_summary.get('failed_files', 0)
        
        # Process JSON files
        json_summary = consolidator.process_directory(data_directory, "*.json")
        summary['total_files'] += json_summary.get('total_files', 0)
        summary['processed_files'] += json_summary.get('processed_files', 0)
        summary['failed_files'] += json_summary.get('failed_files', 0)
        
        # Generate reports
        logger.info("Generating analysis and quality reports...")
        
        # Export analysis results
        consolidator.export_analysis_results("shipping_analysis_results.xlsx")
        
        # Generate data quality report
        quality_report = consolidator.generate_data_quality_report()
        
        # Save quality report to JSON
        with open("data_quality_report.json", "w") as f:
            json.dump(quality_report, f, indent=2, default=str)
        
        # Print summary
        print("\n" + "="*60)
        print("SHIPPING DATA CONSOLIDATION SUMMARY")
        print("="*60)
        print(f"Total files processed: {summary['total_files']}")
        print(f"Successfully processed: {summary['processed_files']}")
        print(f"Failed to process: {summary['failed_files']}")
        print(f"Total records in database: {summary['total_records']}")
        print(f"Database file: {database_path}")
        print(f"Analysis results: shipping_analysis_results.xlsx")
        print(f"Quality report: data_quality_report.json")
        print("="*60)
        
        logger.info("Shipping data consolidation process completed successfully!")
        
    except Exception as e:
        logger.error(f"Error in main process: {e}")
        raise
    
    finally:
        consolidator.close()


if __name__ == "__main__":
    main() 