package com.harshbargude.jobportal.service;

import com.harshbargude.jobportal.dto.UserDto.CreateUserRequest;
import com.harshbargude.jobportal.dto.UserDto.UpdateUserRequestResponce;
import com.harshbargude.jobportal.entity.User;
import java.util.List;
import java.util.Optional;

public interface UserService {
    List<User> findAll();
    Optional<User> findById(Long id);
    User create(CreateUserRequest createUserRequest);
    Optional<User> update(Long id, UpdateUserRequestResponce dto);
    boolean delete(Long id);
}
