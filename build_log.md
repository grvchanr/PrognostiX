Step 1:
Project initialization
Initialized a new React project in the prognostix-ai directory using Vite.

Step 2:
Dependency installation
Installed required formatting, icons, and charting dependencies (Tailwind CSS, lucide-react, recharts).

Step 3:
Framework setup
Configured vite.config.js with plugins for React and Tailwind CSS, and set up global CSS for custom scrollbars.

Step 4:
Component creation & layout setup
Created the main App component with a clean header, tagline, and established a responsive dashboard grid without a sidebar to maintain complete focus on data.

Step 5:
Data simulation logic
Implemented real-time data simulation logic using useEffect and setInterval to update machine telemetry every 1.5 seconds.

Step 6:
Fleet overview setup
Built the Fleet Overview grid displaying status badges, health percentages, and Remaining Useful Life (RUL) for four initial machine assets.

Step 7:
Alert system setup
Implemented an active alerts panel that lists critical and warning events with visual indicators and mock data timelines.

Step 8:
AI predictions setup
Created an AI Prognostics card to display the estimated failure time, complete with a call-to-action button to execute work orders.

Step 9:
Sensor graph implementation
Developed the custom SensorChart component using Recharts to handle the live plotting of vibration, temperature, acoustic, and current data.

Step 10:
Global UI refinement
Transformed the original dark mode layout into a highly polished, professional industrial light mode dashboard using white cards and #f5f7fa backgrounds.

Step 11:
Typography enhancements
Restructured the layout typography with bold, tracked lettering for raw numerical data and removed structural card borders to maintain an enterprise aesthetic.

Step 12:
Live graphs aesthetic overhaul
Refined the sensor graphs to be the main visual focus by enlarging their containers, implementing smooth monotoneX curves with thicker rounded strokes, and adding subtle translucent gradient fills under each path.

Step 13:
Graph axes formatting
Removed all heavy Cartesian grids and axes lines from the sensor graphs, preserving only minimal gray tick values to satisfy the clean minimal axis requirement.
