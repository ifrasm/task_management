import sqlite3
import os

db_paths = [
    'backend/instance/database.sqlite',
    'instance/database.sqlite',
    'database.sqlite'
]

for db_path in db_paths:
    if not os.path.exists(db_path):
        print(f"Database not found at {db_path}, skipping.")
        continue

    print(f"Migrating {db_path}...")
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    try:
        # Add category column to task table
        cursor.execute("ALTER TABLE task ADD COLUMN category VARCHAR(50) DEFAULT 'General'")
        print(f"  Added 'category' column to 'task' table in {db_path}.")
    except sqlite3.OperationalError as e:
        print(f"  Error adding 'category' column to {db_path}: {e}")

    try:
        # Create comment table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS comment (
                id VARCHAR(36) PRIMARY KEY,
                content TEXT NOT NULL,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
                task_id VARCHAR(36) NOT NULL,
                user_id VARCHAR(36) NOT NULL,
                FOREIGN KEY (task_id) REFERENCES task (id),
                FOREIGN KEY (user_id) REFERENCES user (id)
            )
        ''')
        print(f"  Created 'comment' table in {db_path}.")
    except sqlite3.OperationalError as e:
        print(f"  Error creating 'comment' table in {db_path}: {e}")

    conn.commit()
    conn.close()

print("Migration completed for all available databases.")
