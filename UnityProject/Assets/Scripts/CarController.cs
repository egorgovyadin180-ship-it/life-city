using UnityEngine;

[RequireComponent(typeof(Rigidbody))]
public sealed class CarController : MonoBehaviour
{
    [Header("Driving")]
    public float acceleration = 22f;
    public float reverseAcceleration = 10f;
    public float maxSpeed = 32f;
    public float steering = 82f;
    public float brakeStrength = 30f;
    public float nitroMultiplier = 1.55f;
    Rigidbody body;
    float throttle, turn;
    bool handbrake, nitro;
    public float SpeedKmh => body ? body.velocity.magnitude * 3.6f : 0f;

    void Awake()
    {
        body = GetComponent<Rigidbody>();
        body.mass = 1250f;
        body.drag = .12f;
        body.angularDrag = 2.8f;
        body.centerOfMass = new Vector3(0, -.45f, 0);
        body.interpolation = RigidbodyInterpolation.Interpolate;
        body.constraints = RigidbodyConstraints.FreezeRotationX | RigidbodyConstraints.FreezeRotationZ;
    }

    void Update()
    {
        throttle = (Input.GetKey(KeyCode.W) || Input.GetKey(KeyCode.UpArrow) ? 1f : 0f)
                 - (Input.GetKey(KeyCode.S) || Input.GetKey(KeyCode.DownArrow) ? 1f : 0f);
        turn = (Input.GetKey(KeyCode.D) || Input.GetKey(KeyCode.RightArrow) ? 1f : 0f)
             - (Input.GetKey(KeyCode.A) || Input.GetKey(KeyCode.LeftArrow) ? 1f : 0f);
        handbrake = Input.GetKey(KeyCode.Space);
        nitro = Input.GetKey(KeyCode.LeftShift) && throttle > 0;
    }

    void FixedUpdate()
    {
        if (Mathf.Abs(throttle) > .01f && body.velocity.magnitude < maxSpeed * (nitro ? nitroMultiplier : 1f))
        {
            float power = throttle > 0 ? acceleration : reverseAcceleration;
            body.AddForce(transform.forward * throttle * power * (nitro ? nitroMultiplier : 1f), ForceMode.Acceleration);
        }
        if (handbrake) body.AddForce(-body.velocity * brakeStrength, ForceMode.Acceleration);
        float speedFactor = Mathf.Clamp01(body.velocity.magnitude / 2f);
        if (body.velocity.sqrMagnitude > .3f)
            body.MoveRotation(body.rotation * Quaternion.Euler(0, turn * steering * speedFactor * Time.fixedDeltaTime * Mathf.Sign(Vector3.Dot(body.velocity, transform.forward)), 0));
        Vector3 local = transform.InverseTransformDirection(body.velocity);
        local.x = Mathf.Lerp(local.x, 0, Time.fixedDeltaTime * (handbrake ? 1.5f : 4f));
        body.velocity = transform.TransformDirection(local);
    }

    public void SetDriving(bool enabled) { this.enabled = enabled; if (!enabled) body.velocity = Vector3.zero; }
}
