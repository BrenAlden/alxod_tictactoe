from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np

app = Flask(__name__)
CORS(app)  

try:
    model = joblib.load('tictactoe_model.joblib')
except FileNotFoundError:
    print("Error: The file 'tictactoe_model.joblib' was not found.")
    print("Please make sure the trained model file is in the same directory as this script.")
    exit()

@app.route('/api/predict_move', methods=['POST'])
def predict_move():
    data = request.json
    board = data['board']
    
    valid_moves = [i for i, square in enumerate(board) if square == 0]
    
    if not valid_moves:
        return jsonify({'move': -1})
    
    is_x_turn = sum(1 for x in board if x == 1) == sum(1 for o in board if o == -1)
    
    model_input_board = list(board)
    if not is_x_turn: # if it's O's turn
        model_input_board = [-val for val in model_input_board]

    board_reshaped = np.array(model_input_board).reshape(1, -1)
    predicted_move = model.predict(board_reshaped)[0]
    if predicted_move in valid_moves:
        return jsonify({'move': int(predicted_move)})
    else:
        print(f"Warning: Model predicted invalid move {predicted_move}. Choosing a random move.")
        return jsonify({'move': int(np.random.choice(valid_moves))})

if __name__ == '__main__':
    app.run(port=5001)