# Statistics Feature - Daily Todo Analytics

## Overview

The Statistics feature tracks daily todo completion patterns and displays them in an interactive bar chart. It helps users understand their productivity by showing:

- How many todos were created each day
- How many todos were completed on the same day they were created
- Completion rate percentage per day

## How to Access

1. Click on your **profile icon** in the navbar
2. Select **"Statistics"** from the dropdown menu
3. The statistics modal will open showing your daily todo analytics

## Features

### Time Periods

You can view statistics for:

- **7 Days** - Last week
- **14 Days** - Last two weeks
- **30 Days** - Last month

### Summary Cards

At the top, you'll see three summary cards:

1. **Total Created** - Total number of todos created in the selected period
2. **Completed Same Day** - Number of todos completed on the day they were created
3. **Completion Rate** - Percentage of todos completed on the same day

### Bar Chart

- **Green bars** (Forest Green) - Todos created each day
- **Olive bars** (Olive Green) - Todos completed same day
- **Percentage below** - Daily completion rate
- Hover over bars to see exact numbers

## How It Works

### Backend Tracking

The system tracks:

- `created_at` - When a todo was created
- `completed_at` - When a todo was marked as completed
- A todo is counted as "completed same day" when `DATE(created_at) = DATE(completed_at)`

### Database

A new `completed_at` column was added to the todos table with an automatic trigger that sets the timestamp when a todo is marked as completed.

### API Endpoint

- **GET** `/api/todos/stats/daily?days=7`
- Returns daily statistics for the specified number of days
- Requires authentication token

## Color Scheme

Following the natural earth-tone palette:

- Primary (Forest Green): #2F5D50 - Created todos bars
- Secondary (Olive Green): #6B8E23 - Completed todos bars
- Accent (Earth Brown): #8B6F47 - Error messages
- Background: #F7F6F2 - Modal background sections
- Card Background: #FFFFFF - Main modal and cards

## Example Use Case

**Scenario:** You create 3 todos today and complete all of them by end of day.
**Result:** Tomorrow's statistics will show:

- 3 created todos (green bar)
- 3 completed same day (olive bar)
- 100% completion rate

This helps you track your "daily closure" habit and see patterns in your productivity!
