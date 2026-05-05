'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'

interface Todo {
  id: number
  text: string
  completed: boolean
  created_at: string
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [newTodoText, setNewTodoText] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    if (supabase) {
      fetchTodos()
    } else {
      setLoading(false)
      setError('Supabase is not configured. Please set environment variables.')
    }
  }, [])

  async function fetchTodos() {
    if (!supabase) return
    setLoading(true)
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) {
      console.error('Error fetching todos:', error.message)
    } else {
      setTodos(data || [])
    }
    setLoading(false)
  }

  async function addTodo(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!supabase || !newTodoText.trim()) return
    const { data, error } = await supabase
      .from('todos')
      .insert([{ text: newTodoText.trim() }])
      .select()
    if (error) {
      console.error('Error adding todo:', error.message)
      return
    }
    if (data) {
      setTodos([data[0], ...todos])
    }
    setNewTodoText('')
  }

  async function toggleTodo(id: number, completed: boolean) {
    if (!supabase) return
    const { error } = await supabase
      .from('todos')
      .update({ completed: !completed })
      .eq('id', id)
    if (error) {
      console.error('Error toggling todo:', error.message)
      return
    }
    setTodos(todos.map(todo => todo.id === id ? { ...todo, completed: !completed } : todo))
  }

  async function deleteTodo(id: number) {
    if (!supabase) return
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id)
    if (error) {
      console.error('Error deleting todo:', error.message)
      return
    }
    setTodos(todos.filter(todo => todo.id !== id))
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-center text-gray-800 mb-6">Todo App</h1>

      {error && <p className="text-center text-red-500 mb-4">{error}</p>}

      <form onSubmit={addTodo} className="flex mb-4">
        <input
          type="text"
          value={newTodoText}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTodoText(e.target.value)}
          placeholder="Add a new todo..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          disabled={!supabase}
        />
        <button
          type="submit"
          className="px-4 py-2 bg-indigo-600 text-white rounded-r-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          disabled={!supabase}
        >
          Add
        </button>
      </form>

      {loading ? (
        <p className="text-center text-gray-500">Loading...</p>
      ) : todos.length === 0 ? (
        <p className="text-center text-gray-500">No todos yet. Add one above!</p>
      ) : (
        <ul className="space-y-2">
          {todos.map(todo => (
            <li
              key={todo.id}
              className="flex items-center justify-between px-4 py-2 bg-white rounded-md shadow-sm border border-gray-200"
            >
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo.id, todo.completed)}
                  className="mr-3 h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  disabled={!supabase}
                />
                <span
                  className={`text-gray-800 ${todo.completed ? 'line-through text-gray-400' : ''}`}
                >
                  {todo.text}
                </span>
              </div>
              <button
                onClick={() => deleteTodo(todo.id)}
                className="text-red-500 hover:text-red-700 focus:outline-none"
                disabled={!supabase}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}