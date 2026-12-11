using UnityEngine;

[RequireComponent(typeof(CharacterController))]
public sealed class WalkerController : MonoBehaviour
{
    public float moveSpeed = 5f;
    public float turnSpeed = 160f;
    CharacterController controller;
    float verticalVelocity;
    void Awake() { controller = GetComponent<CharacterController>(); }
    void Update()
    {
        float forward = (Input.GetKey(KeyCode.W) ? 1 : 0) - (Input.GetKey(KeyCode.S) ? 1 : 0);
        float turn = (Input.GetKey(KeyCode.D) ? 1 : 0) - (Input.GetKey(KeyCode.A) ? 1 : 0);
        transform.Rotate(0, turn * turnSpeed * Time.deltaTime, 0);
        if (controller.isGrounded && verticalVelocity < 0) verticalVelocity = -1f;
        verticalVelocity += Physics.gravity.y * Time.deltaTime;
        Vector3 motion = transform.forward * (forward * moveSpeed) + Vector3.up * verticalVelocity;
        controller.Move(motion * Time.deltaTime);
    }
}
