using UnityEngine;

public sealed class ThirdPersonCamera : MonoBehaviour
{
    public Transform target;
    public Vector3 offset = new Vector3(0, 5.2f, -9.5f);
    public float followSharpness = 7f;
    void LateUpdate()
    {
        if (!target) return;
        Vector3 wanted = target.position + target.TransformDirection(offset);
        transform.position = Vector3.Lerp(transform.position, wanted, 1f - Mathf.Exp(-followSharpness * Time.deltaTime));
        transform.LookAt(target.position + Vector3.up * 1.25f);
    }
}
