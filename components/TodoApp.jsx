/**
 * ============================================================
 *  MINI PROJECT 1: To-Do List App
 *  Covers: Variables, Data Types, Functions, Loops,
 *          Conditionals, Components, State, Props,
 *          Event Handling, Styling in React Native
 * ============================================================
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';

// ─────────────────────────────────────────────
// CONCEPT: Functional Component + Props
// A reusable child component that receives data via props
// ─────────────────────────────────────────────
const TodoItem = ({ item, onToggle, onDelete }) => {
  return (
    <View style={styles.todoItem}>
      {/* CONCEPT: Conditional Styling based on state */}
      <TouchableOpacity onPress={() => onToggle(item.id)} style={styles.checkArea}>
        <View style={[styles.checkbox, item.completed && styles.checkboxDone]}>
          {/* CONCEPT: Conditional Rendering with && operator */}
          {item.completed && <Text style={styles.checkmark}>✓</Text>}
        </View>
        <Text style={[styles.todoText, item.completed && styles.todoTextDone]}>
          {item.text}
        </Text>
      </TouchableOpacity>

      {/* CONCEPT: Event Handling — onPress calls a function passed via props */}
      <TouchableOpacity onPress={() => onDelete(item.id)} style={styles.deleteBtn}>
        <Text style={styles.deleteBtnText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
};

// ─────────────────────────────────────────────
// CONCEPT: Functional Component + State (useState Hook)
// Main parent component managing application state
// ─────────────────────────────────────────────
const TodoApp = () => {

  // CONCEPT: Variables & Data Types
  // string — text input value
  const [inputText, setInputText] = useState('');

  // array of objects — our todo list
  const [todos, setTodos] = useState([
    { id: 1, text: 'Learn JavaScript Basics', completed: true },
    { id: 2, text: 'Understand React Components', completed: true },
    { id: 3, text: 'Setup React Native Environment', completed: false },
    { id: 4, text: 'Build my first mini-project', completed: false },
  ]);

  // string — current filter ("all" | "active" | "done")
  const [filter, setFilter] = useState('all');

  // ─────────────────────────────────────────
  // CONCEPT: Functions
  // ─────────────────────────────────────────

  // Function to add a new todo
  const addTodo = () => {
    // CONCEPT: Conditional — guard clause
    if (inputText.trim() === '') {
      Alert.alert('Oops!', 'Please enter a task before adding.');
      return;
    }

    // CONCEPT: Creating new object with computed id
    const newTodo = {
      id: Date.now(),           // number data type
      text: inputText.trim(),   // string data type
      completed: false,         // boolean data type
    };

    // CONCEPT: Updating array state (spread operator)
    setTodos([...todos, newTodo]);
    setInputText('');
  };

  // Function to toggle completed status
  const toggleTodo = (id) => {
    // CONCEPT: Array.map() loop — iterates over every todo
    const updated = todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    setTodos(updated);
  };

  // Function to delete a todo
  const deleteTodo = (id) => {
    // CONCEPT: Array.filter() — filters out the deleted item
    const remaining = todos.filter((todo) => todo.id !== id);
    setTodos(remaining);
  };

  // Function to clear all completed todos
  const clearCompleted = () => {
    setTodos(todos.filter((todo) => !todo.completed));
  };

  // ─────────────────────────────────────────
  // CONCEPT: Switch Statement for filtering
  // ─────────────────────────────────────────
  const getFilteredTodos = () => {
    switch (filter) {
      case 'active':
        return todos.filter((todo) => !todo.completed);
      case 'done':
        return todos.filter((todo) => todo.completed);
      default:
        return todos;
    }
  };

  // CONCEPT: Variables holding computed values
  const filteredTodos = getFilteredTodos();
  const completedCount = todos.filter((t) => t.completed).length;
  const totalCount = todos.length;
  const activeCount = totalCount - completedCount;

  // ─────────────────────────────────────────
  // CONCEPT: JSX — Component Rendering
  // ─────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📝 My To-Do List</Text>
        <Text style={styles.headerSub}>
          {activeCount} task{activeCount !== 1 ? 's' : ''} remaining
        </Text>
      </View>

      {/* INPUT AREA */}
      {/* CONCEPT: Controlled Input — TextInput value tied to state */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Add a new task..."
          placeholderTextColor="#aaa"
          value={inputText}
          onChangeText={setInputText}           // onChange event handler
          onSubmitEditing={addTodo}              // keyboard "Done" triggers addTodo
          returnKeyType="done"
        />
        <TouchableOpacity style={styles.addBtn} onPress={addTodo}>
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* FILTER TABS */}
      {/* CONCEPT: Loop over filter options array */}
      <View style={styles.filterRow}>
        {['all', 'active', 'done'].map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {/* CONCEPT: String methods */}
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* TODO LIST */}
      {/* CONCEPT: FlatList — renders array data efficiently */}
      <FlatList
        data={filteredTodos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          // CONCEPT: Passing props down to child component
          <TodoItem item={item} onToggle={toggleTodo} onDelete={deleteTodo} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>🎉 No tasks here!</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />

      {/* FOOTER */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          ✅ {completedCount} / {totalCount} completed
        </Text>
        {completedCount > 0 && (
          <TouchableOpacity onPress={clearCompleted}>
            <Text style={styles.clearText}>Clear Completed</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

// ─────────────────────────────────────────────
// CONCEPT: Styling in React Native
// StyleSheet.create() for organized, optimized styles
// All values are numbers (dp units), not px strings
// ─────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },

  // ── Header ──────────────────────────────
  header: {
    backgroundColor: '#4C6EF5',
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerSub: {
    fontSize: 14,
    color: '#C5CAFF',
  },

  // ── Input Row ───────────────────────────
  inputRow: {
    flexDirection: 'row',
    margin: 16,
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  addBtn: {
    backgroundColor: '#4C6EF5',
    width: 50,
    height: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4C6EF5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  addBtnText: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '300',
    lineHeight: 30,
  },

  // ── Filters ─────────────────────────────
  filterRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: '#E8EAF6',
    borderRadius: 10,
    padding: 4,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  filterBtnActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  filterText: {
    fontSize: 14,
    color: '#888',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#4C6EF5',
    fontWeight: '700',
  },

  // ── List ────────────────────────────────
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  todoItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  checkArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: '#4C6EF5',
    borderColor: '#4C6EF5',
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  todoText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  todoTextDone: {
    textDecorationLine: 'line-through',
    color: '#aaa',
  },
  deleteBtn: {
    padding: 4,
    marginLeft: 8,
  },
  deleteBtnText: {
    fontSize: 16,
    color: '#FDA4AF',
    fontWeight: 'bold',
  },

  // ── Empty State ──────────────────────────
  emptyBox: {
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyText: {
    fontSize: 18,
    color: '#bbb',
  },

  // ── Footer ──────────────────────────────
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#E8EAF6',
    backgroundColor: '#fff',
  },
  footerText: {
    fontSize: 13,
    color: '#666',
  },
  clearText: {
    fontSize: 13,
    color: '#4C6EF5',
    fontWeight: '600',
  },
});

export default TodoApp;
