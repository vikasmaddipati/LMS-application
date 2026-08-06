"use client";

import React, { useRef, useState, useEffect } from "react";
import {
  X, Pen, Eraser, Square, Circle as CircleIcon, Minus, Type,
  RotateCcw, Trash2, Download, ShieldAlert, Sparkles, Check
} from "lucide-react";
import { Room, RoomEvent } from "livekit-client";

interface CollaborativeWhiteboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: Room;
  isHost: boolean;
  allowStudentWhiteboard?: boolean;
  onToggleAllowStudentWhiteboard?: (allow: boolean) => void;
}

type Tool = "pen" | "eraser" | "rectangle" | "circle" | "line" | "text";

export default function CollaborativeWhiteboardModal({
  isOpen,
  onClose,
  room,
  isHost,
  allowStudentWhiteboard = false,
  onToggleAllowStudentWhiteboard,
}: CollaborativeWhiteboardModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [currentTool, setCurrentTool] = useState<Tool>("pen");
  const [strokeColor, setStrokeColor] = useState("#3b82f6");
  const [lineWidth, setLineWidth] = useState(4);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const historyRef = useRef<ImageData[]>([]);

  const canDraw = isHost || allowStudentWhiteboard;

  useEffect(() => {
    if (!isOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Save blank initial state to history
    if (historyRef.current.length === 0) {
      historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    }

    // Listen to incoming data channel messages for whiteboard drawings
    const handleDataReceived = (payload: Uint8Array, participant?: any) => {
      try {
        const text = new TextDecoder().decode(payload);
        const data = JSON.parse(text);
        if (data.type === "WHITEBOARD_STROKE") {
          drawRemoteStroke(ctx, data.stroke);
        } else if (data.type === "WHITEBOARD_CLEAR") {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          historyRef.current = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
        }
      } catch (_) {}
    };

    room.on(RoomEvent.DataReceived, handleDataReceived);
    return () => {
      room.off(RoomEvent.DataReceived, handleDataReceived);
    };
  }, [isOpen, room]);

  if (!isOpen) return null;

  const broadcastStroke = (strokeData: any) => {
    try {
      const payload = new TextEncoder().encode(
        JSON.stringify({ type: "WHITEBOARD_STROKE", stroke: strokeData })
      );
      room.localParticipant?.publishData(payload, { reliable: true });
    } catch (_) {}
  };

  const broadcastClear = () => {
    try {
      const payload = new TextEncoder().encode(
        JSON.stringify({ type: "WHITEBOARD_CLEAR" })
      );
      room.localParticipant?.publishData(payload, { reliable: true });
    } catch (_) {}
  };

  const drawRemoteStroke = (ctx: CanvasRenderingContext2D, stroke: any) => {
    ctx.save();
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (stroke.tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = stroke.width * 3;
    } else {
      ctx.globalCompositeOperation = "source-over";
    }

    if (stroke.tool === "pen" || stroke.tool === "eraser") {
      ctx.beginPath();
      ctx.moveTo(stroke.fromX, stroke.fromY);
      ctx.lineTo(stroke.toX, stroke.toY);
      ctx.stroke();
    } else if (stroke.tool === "rectangle") {
      ctx.strokeRect(stroke.fromX, stroke.fromY, stroke.toX - stroke.fromX, stroke.toY - stroke.fromY);
    } else if (stroke.tool === "circle") {
      const radius = Math.hypot(stroke.toX - stroke.fromX, stroke.toY - stroke.fromY);
      ctx.beginPath();
      ctx.arc(stroke.fromX, stroke.fromY, radius, 0, 2 * Math.PI);
      ctx.stroke();
    } else if (stroke.tool === "line") {
      ctx.beginPath();
      ctx.moveTo(stroke.fromX, stroke.fromY);
      ctx.lineTo(stroke.toX, stroke.toY);
      ctx.stroke();
    }
    ctx.restore();
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canDraw) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDrawing(true);
    setStartPos({ x, y });

    const ctx = canvas.getContext("2d");
    if (ctx) {
      historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !startPos || !canDraw) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;

    if (currentTool === "pen" || currentTool === "eraser") {
      drawRemoteStroke(ctx, {
        tool: currentTool,
        fromX: startPos.x,
        fromY: startPos.y,
        toX: currentX,
        toY: currentY,
        color: strokeColor,
        width: lineWidth,
      });

      broadcastStroke({
        tool: currentTool,
        fromX: startPos.x,
        fromY: startPos.y,
        toX: currentX,
        toY: currentY,
        color: strokeColor,
        width: lineWidth,
      });

      setStartPos({ x: currentX, y: currentY });
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !startPos || !canDraw) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const endX = e.clientX - rect.left;
    const endY = e.clientY - rect.top;

    if (currentTool !== "pen" && currentTool !== "eraser") {
      drawRemoteStroke(ctx, {
        tool: currentTool,
        fromX: startPos.x,
        fromY: startPos.y,
        toX: endX,
        toY: endY,
        color: strokeColor,
        width: lineWidth,
      });

      broadcastStroke({
        tool: currentTool,
        fromX: startPos.x,
        fromY: startPos.y,
        toX: endX,
        toY: endY,
        color: strokeColor,
        width: lineWidth,
      });
    }

    setIsDrawing(false);
    setStartPos(null);
  };

  const handleUndo = () => {
    if (!canDraw || historyRef.current.length <= 1) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    historyRef.current.pop();
    const previousState = historyRef.current[historyRef.current.length - 1];
    if (previousState) {
      ctx.putImageData(previousState, 0, 0);
    }
  };

  const handleClear = () => {
    if (!canDraw) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    broadcastClear();
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `whiteboard-${Date.now()}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col font-sans text-white">
      {/* Header */}
      <div className="h-14 bg-gray-900 border-b border-gray-800 px-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Sparkles className="text-yellow-400" size={20} />
          <h3 className="font-extrabold text-sm tracking-wide">Interactive Collaborative Whiteboard</h3>
          {!canDraw && (
            <span className="px-2.5 py-0.5 bg-amber-950 border border-amber-500/40 text-amber-300 text-[10px] font-bold rounded-full flex items-center gap-1">
              <ShieldAlert size={12} /> View Only (Instructor Permission Required)
            </span>
          )}
        </div>

        <div className="flex items-center gap-4">
          {isHost && (
            <button
              onClick={() => onToggleAllowStudentWhiteboard?.(!allowStudentWhiteboard)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                allowStudentWhiteboard ? "bg-emerald-600 text-white" : "bg-gray-800 text-gray-300 hover:bg-gray-700"
              }`}
            >
              {allowStudentWhiteboard ? "✓ Student Drawing Allowed" : "Enable Student Drawing"}
            </button>
          )}
          <button onClick={onClose} className="p-2 rounded-xl text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Main Canvas & Toolbar */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Toolbar */}
        <div className="w-16 bg-gray-900 border-r border-gray-800 p-3 flex flex-col items-center gap-3">
          <button
            onClick={() => setCurrentTool("pen")}
            disabled={!canDraw}
            className={`p-3 rounded-xl transition-all ${currentTool === "pen" ? "bg-indigo-600 text-white" : "text-gray-400 hover:bg-gray-800"}`}
            title="Pen"
          >
            <Pen size={18} />
          </button>
          <button
            onClick={() => setCurrentTool("eraser")}
            disabled={!canDraw}
            className={`p-3 rounded-xl transition-all ${currentTool === "eraser" ? "bg-indigo-600 text-white" : "text-gray-400 hover:bg-gray-800"}`}
            title="Eraser"
          >
            <Eraser size={18} />
          </button>
          <button
            onClick={() => setCurrentTool("rectangle")}
            disabled={!canDraw}
            className={`p-3 rounded-xl transition-all ${currentTool === "rectangle" ? "bg-indigo-600 text-white" : "text-gray-400 hover:bg-gray-800"}`}
            title="Rectangle"
          >
            <Square size={18} />
          </button>
          <button
            onClick={() => setCurrentTool("circle")}
            disabled={!canDraw}
            className={`p-3 rounded-xl transition-all ${currentTool === "circle" ? "bg-indigo-600 text-white" : "text-gray-400 hover:bg-gray-800"}`}
            title="Circle"
          >
            <CircleIcon size={18} />
          </button>
          <button
            onClick={() => setCurrentTool("line")}
            disabled={!canDraw}
            className={`p-3 rounded-xl transition-all ${currentTool === "line" ? "bg-indigo-600 text-white" : "text-gray-400 hover:bg-gray-800"}`}
            title="Line"
          >
            <Minus size={18} />
          </button>

          <hr className="w-8 border-gray-800 my-1" />

          {/* Color Picker */}
          <input
            type="color"
            value={strokeColor}
            onChange={(e) => setStrokeColor(e.target.value)}
            disabled={!canDraw}
            className="w-8 h-8 rounded-lg cursor-pointer border-none bg-transparent"
            title="Stroke Color"
          />

          <hr className="w-8 border-gray-800 my-1" />

          <button onClick={handleUndo} disabled={!canDraw} className="p-3 rounded-xl text-gray-400 hover:bg-gray-800" title="Undo">
            <RotateCcw size={18} />
          </button>
          <button onClick={handleClear} disabled={!canDraw} className="p-3 rounded-xl text-red-400 hover:bg-red-950/40" title="Clear Canvas">
            <Trash2 size={18} />
          </button>
          <button onClick={handleDownload} className="p-3 rounded-xl text-emerald-400 hover:bg-emerald-950/40" title="Download Whiteboard PNG">
            <Download size={18} />
          </button>
        </div>

        {/* Canvas Workspace */}
        <div className="flex-1 bg-white flex items-center justify-center p-4 overflow-hidden">
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            className={`bg-white shadow-2xl rounded-2xl border border-gray-300 ${canDraw ? "cursor-crosshair" : "cursor-not-allowed"}`}
          />
        </div>
      </div>
    </div>
  );
}
