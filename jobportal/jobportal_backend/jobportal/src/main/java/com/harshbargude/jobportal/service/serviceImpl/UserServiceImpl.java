package com.harshbargude.jobportal.service.serviceImpl;

import com.harshbargude.jobportal.dto.UserDto;
import com.harshbargude.jobportal.dto.UserDto.CreateUserRequest;
import com.harshbargude.jobportal.dto.UserDto.UpdateUserRequestResponce;
import com.harshbargude.jobportal.entity.User;
import com.harshbargude.jobportal.repository.UserRepo;
import com.harshbargude.jobportal.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.logging.Logger;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepo userRepo;

    @Autowired
    public UserServiceImpl(UserRepo userRepo) {
        this.userRepo = userRepo;
    }

    @Override
    public List<User> findAll() {
        return userRepo.findAll();
    }

    @Override
    public Optional<User> findById(Long id) {
        return userRepo.findById(id);
    }

    @Override
    public User create(CreateUserRequest dto) {
        User user = new User();
        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail());
        user.setPassword(dto.getPassword()); // note: plain-text for now
        user.setActive(dto.isActive());
        Logger logger = Logger.getLogger(UserServiceImpl.class.getName());
        logger.info("Creating user: " + user.getUsername() + ", Email: " + user.getEmail());    
        return userRepo.save(user);
    }

    @Override
    public Optional<User> update(Long id, UpdateUserRequestResponce dto) {
        return userRepo.findById(id).map(existing -> {
            existing.setUsername(dto.getUsername());
            existing.setEmail(dto.getEmail());
            if (dto.getPassword() != null && !dto.getPassword().isBlank()) {
                existing.setPassword(dto.getPassword());
            }
            existing.setActive(dto.isActive());
            return userRepo.save(existing);
        });
    }

    @Override
    public boolean delete(Long id) {
        if (userRepo.existsById(id)) {
            userRepo.deleteById(id);
            return true;
        }
        return false;
    }
}
