#!/usr/bin/env python3
"""
Sample Data Generator for Shipping Data Consolidator
====================================================

This script generates sample shipping data files with different schemas
to test the consolidation process.
"""

import pandas as pd
import numpy as np
import json
import os
from datetime import datetime, timedelta
from pathlib import Path
import random

def create_sample_data():
    """Create sample shipping data with different schemas."""
    
    # Create shipping_data directory
    data_dir = Path("shipping_data")
    data_dir.mkdir(exist_ok=True)
    
    # Sample data for different schemas
    carriers = ['FedEx', 'UPS', 'USPS', 'DHL', 'Amazon Logistics']
    locations = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose']
    statuses = ['Delivered', 'In Transit', 'Out for Delivery', 'Pending', 'Exception']
    service_types = ['Ground', 'Express', 'Priority', 'Standard', 'Overnight']
    product_categories = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Toys']
    priority_levels = ['Low', 'Medium', 'High', 'Express']
    
    # Generate sample data for different file formats and schemas
    
    # Schema 1: Basic shipping data
    print("Generating basic shipping data...")
    basic_data = []
    for i in range(100):
        shipment_date = datetime.now() - timedelta(days=random.randint(1, 365))
        delivery_date = shipment_date + timedelta(days=random.randint(1, 7))
        
        basic_data.append({
            'Shipment_ID': f'SHIP_{i:06d}',
            'Origin': random.choice(locations),
            'Destination': random.choice(locations),
            'Shipment_Date': shipment_date.strftime('%Y-%m-%d'),
            'Delivery_Date': delivery_date.strftime('%Y-%m-%d'),
            'Carrier': random.choice(carriers),
            'Cost': round(random.uniform(10, 100), 2),
            'Weight': round(random.uniform(1, 50), 2),
            'Status': random.choice(statuses)
        })
    
    # Save as Excel
    df_basic = pd.DataFrame(basic_data)
    df_basic.to_excel(data_dir / "basic_shipping_data.xlsx", index=False)
    
    # Schema 2: Detailed shipping data
    print("Generating detailed shipping data...")
    detailed_data = []
    for i in range(150):
        shipment_date = datetime.now() - timedelta(days=random.randint(1, 365))
        delivery_date = shipment_date + timedelta(days=random.randint(1, 7))
        
        detailed_data.append({
            'tracking_number': f'TRK{random.randint(100000, 999999)}',
            'from_location': random.choice(locations),
            'to_location': random.choice(locations),
            'from_zip': f'{random.randint(10000, 99999)}',
            'to_zip': f'{random.randint(10000, 99999)}',
            'pickup_date': shipment_date.strftime('%Y-%m-%d'),
            'arrival_date': delivery_date.strftime('%Y-%m-%d'),
            'service_provider': random.choice(carriers),
            'shipping_method': random.choice(service_types),
            'package_count': random.randint(1, 10),
            'total_weight_lbs': round(random.uniform(1, 50), 2),
            'shipping_amount': round(random.uniform(10, 100), 2),
            'shipment_state': random.choice(statuses),
            'customer_account': f'CUST{random.randint(1000, 9999)}',
            'recipient_name': f'Customer {random.randint(1, 1000)}',
            'goods_category': random.choice(product_categories),
            'urgency_level': random.choice(priority_levels)
        })
    
    # Save as CSV
    df_detailed = pd.DataFrame(detailed_data)
    df_detailed.to_csv(data_dir / "detailed_shipping_data.csv", index=False)
    
    # Schema 3: Multi-sheet Excel file
    print("Generating multi-sheet Excel file...")
    with pd.ExcelWriter(data_dir / "multi_sheet_shipping.xlsx") as writer:
        # Sheet 1: Domestic shipments
        domestic_data = []
        for i in range(75):
            shipment_date = datetime.now() - timedelta(days=random.randint(1, 365))
            domestic_data.append({
                'ID': f'DOM_{i:04d}',
                'From': random.choice(locations),
                'To': random.choice(locations),
                'Date': shipment_date.strftime('%Y-%m-%d'),
                'Courier': random.choice(carriers),
                'Price': round(random.uniform(15, 75), 2),
                'Mass': round(random.uniform(2, 25), 2),
                'Condition': random.choice(statuses)
            })
        
        df_domestic = pd.DataFrame(domestic_data)
        df_domestic.to_excel(writer, sheet_name='Domestic', index=False)
        
        # Sheet 2: International shipments
        international_data = []
        for i in range(50):
            shipment_date = datetime.now() - timedelta(days=random.randint(1, 365))
            international_data.append({
                'Reference': f'INT_{i:04d}',
                'Origin': random.choice(locations),
                'Destination': random.choice(locations),
                'Order_Date': shipment_date.strftime('%Y-%m-%d'),
                'Shipper': random.choice(carriers),
                'Amount': round(random.uniform(50, 200), 2),
                'Weight_KG': round(random.uniform(5, 100), 2),
                'State': random.choice(statuses)
            })
        
        df_international = pd.DataFrame(international_data)
        df_international.to_excel(writer, sheet_name='International', index=False)
    
    # Schema 4: JSON data
    print("Generating JSON shipping data...")
    json_data = []
    for i in range(80):
        shipment_date = datetime.now() - timedelta(days=random.randint(1, 365))
        delivery_date = shipment_date + timedelta(days=random.randint(1, 7))
        
        json_data.append({
            'shipment_reference': f'REF_{i:05d}',
            'source_location': random.choice(locations),
            'target_location': random.choice(locations),
            'source_zip': f'{random.randint(10000, 99999)}',
            'target_zip': f'{random.randint(10000, 99999)}',
            'shipped_date': shipment_date.strftime('%Y-%m-%d'),
            'received_date': delivery_date.strftime('%Y-%m-%d'),
            'carrier_name': random.choice(carriers),
            'delivery_type': random.choice(service_types),
            'item_quantity': random.randint(1, 15),
            'weight_grams': round(random.uniform(1000, 50000), 2),
            'cost_price': round(random.uniform(20, 150), 2),
            'current_status': random.choice(statuses),
            'client_id': f'CLI{random.randint(100, 999)}',
            'customer_name': f'Client {random.randint(1, 500)}',
            'product_type': random.choice(product_categories),
            'priority': random.choice(priority_levels)
        })
    
    # Save as JSON
    with open(data_dir / "shipping_data.json", 'w') as f:
        json.dump(json_data, f, indent=2)
    
    # Schema 5: Legacy format CSV
    print("Generating legacy format CSV...")
    legacy_data = []
    for i in range(120):
        shipment_date = datetime.now() - timedelta(days=random.randint(1, 365))
        
        legacy_data.append({
            'date': shipment_date.strftime('%Y-%m-%d'),
            'shipped_date': shipment_date.strftime('%Y-%m-%d'),
            'delivered_date': (shipment_date + timedelta(days=random.randint(1, 7))).strftime('%Y-%m-%d'),
            'weight_lbs': round(random.uniform(1, 50), 2),
            'cost': round(random.uniform(10, 100), 2),
            'tracking': f'TRK{random.randint(100000, 999999)}',
            'status': random.choice(statuses),
            'customer': f'Customer {random.randint(1, 1000)}',
            'recipient': f'Recipient {random.randint(1, 1000)}'
        })
    
    # Save as CSV with different encoding
    df_legacy = pd.DataFrame(legacy_data)
    df_legacy.to_csv(data_dir / "legacy_shipping_data.csv", index=False, encoding='latin-1')
    
    print(f"Generated sample data files in {data_dir}/")
    print("Files created:")
    for file in data_dir.glob("*"):
        print(f"  - {file.name}")


if __name__ == "__main__":
    create_sample_data() 