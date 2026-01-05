# System Specification: Industrial MQTT Maintenance Platform

## 1. Data Architecture (The Hierarchy)
Implement a relational structure:
- **Sector**: Container for groups of machines.
- **Machine**: Belongs to a Sector.
- **Sensor**: Belongs to a Machine.
  - Fields: Name, MQTT_ID (Topic), DataType (Analog/Digital), Unit.
  - Alarm Logic: 
    - Warning: Trigger if Value >= Warning_On; Clear if Value < Warning_Off.
    - Critical: Trigger if Value >= Critical_On; Clear if Value < Critical_Off.

## 2. Real-Time & Alarms
- **MQTT Integration**: Connect to broker via WebSockets.
- **Active Alarms**: A live-updating view showing current violations (Warning/Critical) with "Time Since Activation."
- **Alarm History**: Table showing [Sensor Name, Alarm Type, Start Time, Resolve Time, Duration].

## 3. Maintenance & Task Management
- **Task States**: [Pending, On Progress, Done].
- **Features**: 
  - Ability to attach a Task to a specific Machine.
  - Report section for "Final Findings."
  - Comment thread for communication between Technicians and Supervisors.

## 4. Role-Based Access Control (RBAC)
- **Admin**: Full system control + User Management.
- **Supervisor**: Full operational control (Sectors, Machines, Sensors, Tasks, Alarms). No User Management.
- **Technician**: Read-only access to monitoring and alarms; can update Task status and write reports.

## 5. Custom Dashboard (Home)
- **Drag-and-Drop Layout**: Users can add/remove widgets.
- **Widget Selection**:
  - **Graph**: Line chart for historical trends.
  - **Numerical Box**: Title + Current Value + Unit.
  - **Meter/Gauge**: Visual circle or line showing value vs thresholds.