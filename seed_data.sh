#!/bin/bash

# Array of dummy complaint data
declare -a names=("Amit Sharma" "Priya Patel" "Rahul Gupta" "Sneha Rao" "Vikram Singh" "Anjali Verma" "Deepak Kumar" "Sonia Malhotra" "Rohan Das" "Meera Nair")
declare -a categories=("Road/Infrastructure" "Water Supply" "Electricity" "Sanitation" "Public Security" "Road/Infrastructure" "Water Supply" "Electricity" "Sanitation" "Public Security")
declare -a locations=("45 MG Road, Bangalore" "Sector 12, Noida" "Park Street, Kolkata" "Hitech City, Hyderabad" "Powai, Mumbai" "Chandni Chowk, Delhi" "Anna Salai, Chennai" "Civil Lines, Jaipur" "Gomti Nagar, Lucknow" "Paltan Bazaar, Guwahati")

echo "Starting to seed 10 dummy complaints..."

for i in {0..9}; do
  name=${names[$i]}
  cat=${categories[$i]}
  loc=${locations[$i]}
  email=$(echo $name | tr ' ' '.' | tr '[:upper:]' '[:lower:]')@example.com
  
  echo "Registering complaint for $name..."
  
  # Register via POST curl
  curl -s -X POST http://localhost:5000/api/complaints \
    -H "Content-Type: application/json" \
    -d "{
      \"citizenName\": \"$name\",
      \"email\": \"$email\",
      \"phone\": \"+91 987654320$i\",
      \"location\": \"$loc\",
      \"category\": \"$cat\",
      \"description\": \"Automated dummy complaint report for $cat. Urgent attention needed for $loc.\"
    }" > /dev/null
done

echo "Seeding complete! Check your dashboard."
