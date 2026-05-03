"""
CALCULATEE - Core Calculation Engine
Realistic average-usage load analysis for Philippine homes.

Key formulas:
- Average Power:  avg_power = rated_watts x duty_cycle
- Daily Energy:   daily_kwh = (avg_power x hours_per_day) / 1000
- Monthly Energy: monthly_kwh = daily_kwh x 30
- Adjusted Load:  total_avg_power x 1.25  (PEC 125% safety factor for breaker sizing)
- Current:        I = adjusted_power / (V x PF)
- Energy Range:   monthly_kwh x 0.85  to  monthly_kwh x 1.15  (plus/minus 15%)

PF Priority:
1. Per-appliance PF (from preset or user override)
2. Global PF fallback (for custom appliances)
3. Hard default = 0.9
"""


def calculate_load(appliances, circuit_rating=20, global_power_factor=0.9, utility_rate=11.8542):
    """
    Perform a realistic load analysis using average-usage modeling.

    Args:
        appliances: List of dicts with keys:
            - name (str)
            - watts (float): Rated power in watts
            - hours (float): Hours of use per day
            - duty_cycle (float, 0-1): Fraction of rated power actually consumed
            - power_factor (float, 0.7-1.0): Per-appliance PF (optional)
        circuit_rating: Circuit breaker ampere rating
        global_power_factor: Fallback PF for appliances without their own
        utility_rate: Cost per kWh in PHP (default: Meralco avg rate)

    Returns:
        dict with complete load analysis results including energy ranges
    """
    VOLTAGE = 230  # PEC standard nominal supply voltage
    SAFETY_MULTIPLIER = 1.25  # 125% for breaker sizing (PEC)
    SAFETY_FACTOR = 0.80  # 80% rule for continuous load evaluation
    DAYS_PER_MONTH = 30
    RANGE_FACTOR = 0.15  # plus/minus 15% for energy range estimation

    # Validate global inputs
    global_power_factor = max(0.7, min(1.0, float(global_power_factor)))
    circuit_rating = float(circuit_rating)
    utility_rate = float(utility_rate)

    total_rated_power = 0.0
    total_avg_power = 0.0
    total_monthly_kwh = 0.0
    weighted_pf_sum = 0.0  # For weighted average PF calculation
    appliance_details = []

    for appliance in appliances:
        name = appliance.get("name", "Unknown")
        rated_watts = float(appliance.get("watts", 0))
        hours = float(appliance.get("hours", 0))

        # Duty cycle: default 1.0 if not provided, clamped 0-1
        duty_cycle = float(appliance.get("duty_cycle", 1.0))
        duty_cycle = max(0.0, min(1.0, duty_cycle))

        # Power factor priority: per-appliance > global fallback
        # PF is clamped between 0.7 and 1.0
        pf = appliance.get("power_factor")
        if pf is not None:
            pf = max(0.7, min(1.0, float(pf)))
        else:
            pf = global_power_factor

        # === Core calculations ===

        # Average power: what the appliance actually draws on average
        avg_power = rated_watts * duty_cycle

        # Daily energy consumption in kWh
        daily_kwh = (avg_power * hours) / 1000.0

        # Monthly energy consumption
        monthly_kwh = daily_kwh * DAYS_PER_MONTH

        # Monthly cost for this appliance
        monthly_cost = monthly_kwh * utility_rate

        # Accumulate totals
        total_rated_power += rated_watts
        total_avg_power += avg_power
        total_monthly_kwh += monthly_kwh

        # Weighted PF contribution (weighted by avg_power)
        weighted_pf_sum += pf * avg_power

        appliance_details.append({
            "name": name,
            "rated_watts": round(rated_watts, 1),
            "avg_watts": round(avg_power, 1),
            "hours": round(hours, 1),
            "duty_cycle": round(duty_cycle, 2),
            "power_factor": round(pf, 2),
            "monthly_kwh": round(monthly_kwh, 2),
            "monthly_cost": round(monthly_cost, 2),
        })

    # === Aggregate calculations ===

    # Adjusted load for breaker sizing (125% of average)
    adjusted_power = total_avg_power * SAFETY_MULTIPLIER

    # Weighted average power factor across all appliances
    if total_avg_power > 0:
        effective_pf = weighted_pf_sum / total_avg_power
    else:
        effective_pf = global_power_factor

    # Current calculation: I = P / (V x PF)
    # Uses adjusted power for breaker sizing context
    if VOLTAGE * effective_pf > 0:
        current = adjusted_power / (VOLTAGE * effective_pf)
    else:
        current = 0.0

    # Safety evaluation - PEC 80% rule
    safe_threshold = circuit_rating * SAFETY_FACTOR

    if current <= safe_threshold:
        status = "SAFE"
        status_message = "Load is within the 80% safety threshold"
    elif current <= circuit_rating:
        status = "WARNING"
        status_message = "Load exceeds 80% threshold - approaching circuit limit"
    else:
        status = "OVERLOADED"
        status_message = "Load exceeds circuit rating - DANGER"

    # Load percentage relative to circuit rating
    if circuit_rating > 0:
        load_percentage = (current / circuit_rating) * 100.0
    else:
        load_percentage = 0.0

    # Monthly bill (point estimate)
    monthly_bill = total_monthly_kwh * utility_rate

    # Energy and cost ranges (plus/minus 15%)
    monthly_kwh_low = total_monthly_kwh * (1 - RANGE_FACTOR)
    monthly_kwh_high = total_monthly_kwh * (1 + RANGE_FACTOR)
    monthly_bill_low = monthly_kwh_low * utility_rate
    monthly_bill_high = monthly_kwh_high * utility_rate

    return {
        # Power
        "total_rated_power": round(total_rated_power, 1),
        "total_avg_power": round(total_avg_power, 1),
        "adjusted_power": round(adjusted_power, 1),
        # Current and safety
        "current": round(current, 2),
        "effective_pf": round(effective_pf, 2),
        "safe_threshold": round(safe_threshold, 2),
        "circuit_rating": circuit_rating,
        "status": status,
        "status_message": status_message,
        "load_percentage": round(load_percentage, 2),
        # Energy
        "monthly_kwh": round(total_monthly_kwh, 2),
        "monthly_kwh_low": round(monthly_kwh_low, 2),
        "monthly_kwh_high": round(monthly_kwh_high, 2),
        # Cost
        "monthly_bill": round(monthly_bill, 2),
        "monthly_bill_low": round(monthly_bill_low, 2),
        "monthly_bill_high": round(monthly_bill_high, 2),
        # Meta
        "voltage": VOLTAGE,
        "global_power_factor": global_power_factor,
        "utility_rate": utility_rate,
        "appliance_count": len(appliances),
        "appliance_details": appliance_details,
    }
