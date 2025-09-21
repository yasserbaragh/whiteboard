import React, { useEffect, useRef, useState } from 'react'
import "./Whiteboard.css"
import { redirect, useNavigate, useParams } from 'react-router';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';


export default function WhiteBoard() {
  const { id } = useParams<{ id: string }>();
  const socketRef = useRef<WebSocket | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const [color, setColor] = useState<string>("black");
  const [brushSize, setBrushSize] = useState<number>(2);
  const [drawing, setDrawing] = useState<boolean>(false);
  const [drawType, setDrawType] = useState<string>("pen")
  const [users, setUsers] = useState<string[]>([]);
  const [cursors, setCursors] = useState<{ [key: string]: { x: number, y: number } }>({});
  const { user } = useSelector((state: RootState) => state.auth)

  const navigate = useNavigate()

  useEffect(() => {
    console.log(id)
    socketRef.current = new WebSocket(`ws://localhost:4000?roomId=${id}&username=${user?.username}`);
    if (!socketRef) return
    const socket = socketRef.current

    if (!socket) return
    socket.onopen = () => {

    };

    socket.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);

        if (parsed.type === "users") {
          setUsers(parsed.users);
        } else if (parsed.type === "cursor-move") {
          setCursors(prev => ({ ...prev, [parsed.username]: { x: parsed.x, y: parsed.y } }));
        }
        else if (parsed.type === "begin") {
          ctxRef.current?.beginPath();
          ctxRef.current!.strokeStyle = parsed.color;
          ctxRef.current!.lineWidth = parsed.brushSize;
          ctxRef.current?.moveTo(parsed.x, parsed.y);
        } else if (parsed.type === "draw") {
          ctxRef.current?.lineTo(parsed.x, parsed.y);
          ctxRef.current?.stroke();
        } else if (parsed.type === "end") {
          ctxRef.current?.closePath();
        } else if (parsed.type === "clear") {
          if (!canvasRef.current) return
          ctxRef.current?.clearRect(
            0,
            0,
            canvasRef.current.width,
            canvasRef.current.height
          );

        } else if (parsed.type === "room-not-found") {
          navigate("/")
        }

      } catch (error) {
        console.error("Invalid message from server:", event.data);
      }
    }

    socket.onclose = () => {
      console.log("Disconnected from server");
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    return () => {
      socket.close();
    };

  }, [])


  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 900;
    canvas.height = 600;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.lineCap = "round";
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    ctxRef.current = ctx;
  }, []);

  useEffect(() => {
    if (ctxRef.current) {
      ctxRef.current.strokeStyle = color;
      ctxRef.current.lineWidth = brushSize;
    }
  }, [color, brushSize]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const x = e.nativeEvent.offsetX;
    const y = e.nativeEvent.offsetY;

    ctxRef.current?.beginPath();
    ctxRef.current?.moveTo(x, y);
    setDrawing(true);

    const strokeColor = drawType === "eraser" ? "white" : color;

    socketRef.current?.send(JSON.stringify({
      type: "begin",
      x, y, color: strokeColor, brushSize,
      user: user?.username
    }));
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    socketRef.current?.send(JSON.stringify({
      type: "cursor-move",
      x,
      y,
      user: user?.username
    }));

    if (drawing) draw(e); // keep drawing working
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawing) return;

    const x = e.nativeEvent.offsetX
    const y = e.nativeEvent.offsetY
    ctxRef.current!.strokeStyle = drawType === "eraser" ? "white" : color;

    ctxRef.current?.lineTo(
      x,
      y
    );

    ctxRef.current?.stroke();

    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: "draw",
        x,
        y,
        color: drawType === "eraser" ? "white" : color,
        brushSize,
        user: user?.username
      }));
    }
  };

  const stopDrawing = () => {
    ctxRef.current?.closePath();
    setDrawing(false);

    socketRef.current?.send(JSON.stringify({ type: "end" }));
  };

  const clearBoard = () => {
    if (!ctxRef.current || !canvasRef.current) return;
    ctxRef.current.clearRect(
      0,
      0,
      canvasRef.current.width,
      canvasRef.current.height
    );

    socketRef.current?.send(JSON.stringify({ type: "clear" }))
  };


  return (
    <div className="h-screen flex bg-gray-100 bg-black whiteboard">
      {/* Sidebar with users */}
      <aside className="w-48 bg-gray-800 text-white p-4 flex flex-col side">
        <h2 className="text-lg font-bold mb-4">Users</h2>
        <ul id="userList" className="space-y-2">
          {users?.map((username, index) => (
            <li
              key={index}
            >
                  {username}
            </li>
          ))}
        </ul>
      </aside>

      {/* Main board */}
      <main className="flex-1 flex flex-col cont">
        {/* Toolbar */}
        <div className="flex items-center gap-4 p-3 bg-white shadow nav-colors">
          {/* Color Buttons */}
          <div className='flex items-center gap-4 colors'>
            <button className="color-btn bg-black" onClick={() => setColor("black")} style={{ backgroundColor: "black" }}></button>
            <button className="color-btn bg-red-500" onClick={() => setColor("red")} style={{ backgroundColor: "red" }}></button>
            <button className="color-btn bg-blue-500" onClick={() => setColor("blue")} style={{ backgroundColor: "blue" }}></button>
            <button className="color-btn bg-green-500" onClick={() => setColor("green")} style={{ backgroundColor: "green" }}></button>
          </div>

          {/* Custom Color Picker */}
          <input
            type="color"
            onChange={(e) => setColor(e.target.value)}
            className="ml-2 w-10 h-10 rounded-full cursor-pointer select-color"
            style={{ backgroundColor: `${color}` }}
          />
          <input
            type="text"
            placeholder="#HEX / rgb()"
            onBlur={(e) => setColor(e.target.value)}
            className="select-input ml-2 create-color"
          />

          <button onClick={() => setDrawType("eraser")} className="ml-2 px-3 py-1 bg-gray-300 rounded erase" >
            Eraser 🧽
          </button>
          {/* Brush/Eraser Size Slider */}
          <label className="ml-4 text-green-700">Size</label>
          <input
            type="range"
            min="2"
            max="40"
            step="2"
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="slider-input size"
          />

          {/* Draw Types */}
          <select
            onChange={(e) => setDrawType(e.target.value)}
            className="select-input ml-4"
          >
            <option value="pen">Free Draw ✏️</option>
            {/* <option value="line">Line ➖</option>
            <option value="rectangle">Rectangle ▭</option>
            <option value="circle">Circle ⚪</option>
            <option value="star">Star ⭐</option>
            <option value="polygon">Polygon 🔺</option>
            <option value="eraser">Eraser 🧽</option> */}
          </select>

          {/* Clear */}
          <button onClick={clearBoard} className="tool-btn ml-auto clear">
            Clear
          </button>
        </div>

        {/* Canvas */}

        <div className="flex-1 relative bg-gray-50 flex items-center justify-center">
          <canvas
            ref={canvasRef}
            className="board-canvas"
            onMouseDown={startDrawing}
            onMouseMove={handleMouseMove}
            onMouseUp={stopDrawing}
            onMouseOut={stopDrawing}
          ></canvas>

          {Object.entries(cursors).map(([username, pos]) => (
            <div
              key={username}
              className="absolute pointer-events-none"
              style={{ left: pos.x, top: pos.y }}
            >
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-xs bg-black text-white px-1 rounded">
                  {username}vv
                </span>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
