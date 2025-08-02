#!/usr/bin/env python3
"""
Test Script for Shipping Data Consolidator
==========================================

This script demonstrates the functionality of the shipping data consolidator
by generating sample data and running the consolidation process.
"""

import os
import sys
from pathlib import Path

def test_consolidator():
    """Test the shipping data consolidator with sample data."""
    
    print("🚀 SHIPPING DATA CONSOLIDATOR TEST")
    print("=" * 50)
    
    # Step 1: Generate sample data
    print("\n📊 Step 1: Generating sample data...")
    try:
        from sample_data_generator import create_sample_data
        create_sample_data()
        print("✅ Sample data generated successfully!")
    except Exception as e:
        print(f"❌ Error generating sample data: {e}")
        return False
    
    # Step 2: Check if sample data was created
    data_dir = Path("shipping_data")
    if not data_dir.exists():
        print("❌ Sample data directory not found!")
        return False
    
    files = list(data_dir.glob("*"))
    print(f"📁 Found {len(files)} sample files:")
    for file in files:
        print(f"   - {file.name}")
    
    # Step 3: Run the consolidator
    print("\n🔄 Step 2: Running data consolidation...")
    try:
        from shipping_data_consolidator import ShippingDataConsolidator
        
        # Initialize consolidator
        consolidator = ShippingDataConsolidator("test_shipping_metrics.db")
        
        # Process all files
        summary = consolidator.process_directory("shipping_data/")
        
        print(f"✅ Processing complete!")
        print(f"   - Total files: {summary.get('total_files', 0)}")
        print(f"   - Processed: {summary.get('processed_files', 0)}")
        print(f"   - Failed: {summary.get('failed_files', 0)}")
        print(f"   - Total records: {summary.get('total_records', 0)}")
        
        # Step 4: Generate analysis
        print("\n📈 Step 3: Generating analysis reports...")
        consolidator.export_analysis_results("test_analysis_results.xlsx")
        print("✅ Analysis results exported!")
        
        # Step 5: Generate quality report
        quality_report = consolidator.generate_data_quality_report()
        print("✅ Data quality report generated!")
        
        # Step 6: Display sample queries
        print("\n🔍 Step 4: Sample database queries...")
        queries = consolidator.generate_analysis_queries()
        
        # Execute a simple query to show data
        try:
            import pandas as pd
            sample_query = "SELECT COUNT(*) as total_shipments FROM consolidated_shipping_data"
            df = pd.read_sql_query(sample_query, consolidator.conn)
            total_shipments = df.iloc[0]['total_shipments']
            print(f"   - Total shipments in database: {total_shipments}")
            
            # Show carrier distribution
            carrier_query = """
            SELECT carrier, COUNT(*) as count 
            FROM consolidated_shipping_data 
            GROUP BY carrier 
            ORDER BY count DESC
            """
            df_carriers = pd.read_sql_query(carrier_query, consolidator.conn)
            print("   - Carrier distribution:")
            for _, row in df_carriers.iterrows():
                print(f"     * {row['carrier']}: {row['count']} shipments")
                
        except Exception as e:
            print(f"   - Error executing sample queries: {e}")
        
        # Close database connection
        consolidator.close()
        
        print("\n🎉 TEST COMPLETED SUCCESSFULLY!")
        print("=" * 50)
        print("📁 Generated files:")
        print("   - test_shipping_metrics.db (SQLite database)")
        print("   - test_analysis_results.xlsx (Analysis results)")
        print("   - shipping_consolidation.log (Processing log)")
        print("\n🚀 The consolidator is ready for production use!")
        
        return True
        
    except Exception as e:
        print(f"❌ Error during consolidation: {e}")
        return False

def cleanup_test_files():
    """Clean up test files."""
    test_files = [
        "test_shipping_metrics.db",
        "test_analysis_results.xlsx",
        "shipping_consolidation.log",
        "data_quality_report.json"
    ]
    
    for file in test_files:
        if os.path.exists(file):
            os.remove(file)
            print(f"🗑️  Removed {file}")

if __name__ == "__main__":
    # Check if user wants to clean up
    if len(sys.argv) > 1 and sys.argv[1] == "--cleanup":
        cleanup_test_files()
        print("🧹 Cleanup completed!")
    else:
        # Run the test
        success = test_consolidator()
        
        if success:
            print("\n💡 To clean up test files, run: python test_consolidator.py --cleanup")
        else:
            print("\n❌ Test failed. Check the error messages above.") 