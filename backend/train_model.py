import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
import joblib

# 1. Load the dataset
try:
    df = pd.read_csv('tictactoe_games.csv')
except FileNotFoundError:
    exit()

# 2. Preprocess the data
X = []
y = []

for _, row in df.iterrows():
    board_state = [0] * 9
    
    for i in range(1, 10):
        player_char = 'X' if i % 2 != 0 else 'O'
        move_col_name = f'Move {i}-{player_char} (Row-Col)'
        
        move_value = row[move_col_name]
        
        if pd.isna(move_value) or move_value == '---':
            continue
            
        current_board = list(board_state)
        
        if player_char == 'O':
            current_board = [-val for val in current_board]
        
        X.append(current_board)
        
        move_coords = move_value.split('-')
        move_row = int(move_coords[0])
        move_col = int(move_coords[1])
        move_index = move_row * 3 + move_col
        
        y.append(move_index)
        
        board_state[move_index] = 1 if player_char == 'X' else -1

# 3. Train the model
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = DecisionTreeClassifier(random_state=42)
model.fit(X_train, y_train)

joblib.dump(model, 'tictactoe_model.joblib')